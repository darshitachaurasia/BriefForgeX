import { Button } from "@/components/common/BriefPrimitives";
import { AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import type { BlockStyle } from "@/features/brief/types";
import { spacingSides } from "./studio-model";

type Props = {
  style: BlockStyle;
  update: (patch: Partial<BlockStyle>) => void;
};
export function ElementLayout({ style, update }: Props) {
  return (
    <>
      <div className="layout-row">
        Alignment
        <div className="align-options">
          {(
            [
              ["left", AlignLeft],
              ["center", AlignCenter],
              ["right", AlignRight],
            ] as const
          ).map(([align, Icon]) => (
            <button
              key={align}
              aria-label={"Align " + align}
              aria-pressed={style.align === align}
              onClick={() => update({ align })}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>
      {(["paddingSides", "marginSides"] as const).map((key) => {
        const label = key === "paddingSides" ? "Padding" : "Margin";
        const values = spacingSides(style, key);
        return (
          <div className="layout-row" key={key}>
            {label}
            <div className="edge-inputs">
              {["Top", "Right", "Bottom", "Left"].map((side, index) => (
                <label key={side}>
                  <input
                    type="number"
                    aria-label={label + " " + side}
                    min={0}
                    max={100}
                    value={values[index]}
                    onChange={(event) => {
                      const next: [number, number, number, number] = [
                        ...values,
                      ];
                      next[index] = Math.min(
                        100,
                        Math.max(0, Number(event.target.value)),
                      );
                      update({ [key]: next });
                    }}
                  />
                  {side}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

export function TextTools({ style, update }: Props) {
  return (
    <div className="row style-format">
      <Button
        small
        primary={style.bold}
        onClick={() => update({ bold: !style.bold })}
      >
        B
      </Button>
      <Button
        small
        primary={style.italic}
        onClick={() => update({ italic: !style.italic })}
      >
        I
      </Button>
      <Button
        small
        primary={style.underline}
        onClick={() => update({ underline: !style.underline })}
      >
        U
      </Button>
    </div>
  );
}

export function FontControls({ style, update }: Props) {
  return (
    <>
      <label>
        Font
        <select
          value={style.fontFamily}
          onChange={(e) => update({ fontFamily: e.target.value })}
        >
          <option>Inter</option>
          <option>Georgia</option>
          <option>Arial</option>
          <option>monospace</option>
        </select>
      </label>
      <label>
        Size
        <input
          type="number"
          min={8}
          max={96}
          value={style.fontSize}
          onChange={(e) =>
            update({
              fontSize: Math.min(96, Math.max(8, Number(e.target.value))),
            })
          }
        />
      </label>
    </>
  );
}
export function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <label>
      {label}
      <span className="color-value">
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {value.toUpperCase()}
      </span>
    </label>
  );
}
