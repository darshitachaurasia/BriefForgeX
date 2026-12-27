import { Prisma, PrismaClient } from "@prisma/client";
import type { CreateProject, SharedProject, SyncProject } from "@bfx/shared";
import { SavedDesignSchema } from "@bfx/shared";
import type { ProjectRepository } from "./project-repository.js";

export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private async serialize(id: string): Promise<SharedProject | null> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        requirements: true,
        clarifications: true,
        designs: { orderBy: { version: "desc" }, take: 1 },
      },
    });
    if (!project) return null;
    const design = project.designs[0];
    const designParsed =
      design && SavedDesignSchema.safeParse(design.data).success
        ? SavedDesignSchema.parse(design.data)
        : null;
    return {
      id: project.id,
      title: project.title,
      originalRequest: project.originalRequest,
      summary: project.summary,
      status: project.status as SharedProject["status"],
      revision: project.revision,
      approved: project.approved,
      requirements: project.requirements.map((item) => ({
        id: item.id,
        name: item.name,
        quote: item.quote,
        kind: item.kind as SharedProject["requirements"][number]["kind"],
      })),
      clarifications: project.clarifications.map((item) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        sourceQuote: item.sourceQuote,
        reason: item.reason,
      })),
      design: designParsed,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  async list(): Promise<SharedProject[]> {
    const projects = await this.prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    });
    const serialized = await Promise.all(
      projects.map((project) => this.serialize(project.id)),
    );
    return serialized.filter(
      (project): project is SharedProject => project !== null,
    );
  }

  async findById(id: string): Promise<SharedProject | null> {
    return this.serialize(id);
  }

  async create(input: CreateProject): Promise<SharedProject> {
    const project = await this.prisma.project.create({
      data: {
        title: input.title,
        originalRequest: input.originalRequest,
        summary: input.summary,
      },
      select: { id: true },
    });
    const result = await this.serialize(project.id);
    if (!result) throw new Error("Project created but could not be loaded");
    return result;
  }

  async sync(id: string, input: SyncProject): Promise<SharedProject> {
    await this.prisma.$transaction(async (tx) => {
      const current = await tx.project.findUnique({
        where: { id },
        select: { revision: true },
      });
      if (!current) throw new Error("Project not found");
      const nextRevision = input.approved
        ? current.revision
        : current.revision + 1;

      await tx.project.update({
        where: { id },
        data: {
          title: input.title,
          originalRequest: input.originalRequest,
          summary: input.summary,
          status: input.status ?? "draft",
          approved: input.approved ?? false,
          revision: nextRevision,
        },
      });

      await tx.requirement.deleteMany({ where: { projectId: id } });
      if (input.requirements.length) {
        await tx.requirement.createMany({
          data: input.requirements.map((item) => ({
            id: item.id,
            projectId: id,
            name: item.name,
            quote: item.quote,
            kind: item.kind,
          })),
        });
      }

      await tx.clarification.deleteMany({ where: { projectId: id } });
      if (input.clarifications.length) {
        await tx.clarification.createMany({
          data: input.clarifications.map((item) => ({
            id: item.id,
            projectId: id,
            question: item.question,
            answer: item.answer,
            sourceQuote: item.sourceQuote,
            reason: item.reason,
          })),
        });
      }

      if (input.design) {
        await tx.savedDesign.upsert({
          where: {
            projectId_version: {
              projectId: id,
              version: nextRevision,
            },
          },
          update: {
            data: input.design as unknown as Prisma.InputJsonValue,
          },
          create: {
            projectId: id,
            version: nextRevision,
            data: input.design as unknown as Prisma.InputJsonValue,
          },
        });
      }

      await tx.revision.create({
        data: {
          projectId: id,
          number: nextRevision,
          snapshot: {
            title: input.title,
            originalRequest: input.originalRequest,
            summary: input.summary,
            requirements: input.requirements,
            clarifications: input.clarifications,
            design: input.design,
          } as unknown as Prisma.InputJsonValue,
        },
      });
    });
    const result = await this.serialize(id);
    if (!result) throw new Error("Project not found after synchronization");
    return result;
  }

  async approve(id: string): Promise<SharedProject> {
    await this.prisma.$transaction(async (tx) => {
      const current = await tx.project.findUnique({
        where: { id },
        select: { revision: true },
      });
      if (!current) throw new Error("Project not found");
      await tx.project.update({
        where: { id },
        data: { approved: true, status: "approved" },
      });
      await tx.approval.upsert({
        where: {
          projectId_revisionNumber: {
            projectId: id,
            revisionNumber: current.revision,
          },
        },
        update: { approvedAt: new Date() },
        create: {
          projectId: id,
          revisionNumber: current.revision,
        },
      });
    });
    const result = await this.serialize(id);
    if (!result) throw new Error("Project not found after approval");
    return result;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.project.delete({ where: { id } });
  }
}
