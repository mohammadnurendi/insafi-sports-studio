import { useState } from "react";
import { collarReferences, type CollarReference } from "@/lib/collars";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

export function CollarMockup({ collar }: { collar: CollarReference }) {
  const n = collar.variant;
  const classic = collar.category === "Classic";
  const outer = [
    "M70 66Q116 80 162 66L154 103Q143 133 116 148Q89 133 78 103Z",
    "M70 66Q116 80 162 66L154 103Q143 133 116 148Q89 133 78 103Z",
    "M70 66Q116 80 162 66L154 105Q145 132 116 148Q88 134 78 104Z",
    "M70 66Q116 80 162 66L153 101 116 148 79 101Z",
    "M70 66Q116 80 162 66L153 100 132 146H100L79 100Z",
    "M72 64 90 73H142L160 64 157 116 116 149 75 116Z",
    "M70 66Q116 80 162 66L157 112Q147 145 116 145Q85 145 75 112Z",
    "M73 66Q116 80 159 66L153 121 116 149 79 121Z",
    "M70 66Q116 80 162 66L153 107Q141 134 116 148Q87 133 78 107Z",
    "M70 66Q116 80 162 66L154 112 116 147 78 112Z",
    "M70 66Q116 80 162 66L155 115Q143 134 116 148Q89 135 77 115Z",
    "M70 66Q116 80 162 66L154 110Q145 133 116 149Q87 133 78 110Z",
    "M70 66Q116 80 162 66L156 112Q145 144 116 145Q87 144 76 112Z",
    "M68 71Q116 85 164 71L159 102Q148 128 116 150Q84 128 73 102Z",
    "M75 64Q116 77 157 64L155 111Q143 141 116 141Q89 141 77 111Z",
    "M75 64Q116 77 157 64L155 111Q143 141 116 141Q89 141 77 111Z",
  ];
  return (
    <svg
      className="collar-mockup"
      viewBox="0 0 232 200"
      role="img"
      aria-label={`Mockup kerah ${collar.name}`}
    >
      <rect width="232" height="200" rx="12" fill="#fafbf8" />
      <g
        fill="#fff"
        stroke="#707b72"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {classic ? (
          <>
            <path d="M69 66 90 56Q116 64 142 56L163 66 167 111 146 119H86L65 111Z" />
            <path d="M87 60Q116 69 145 60L142 77Q116 83 90 77Z" fill="#f2f4ee" />
            <path
              d={
                n === 5
                  ? "M90 78Q116 88 142 78L136 108Q116 135 96 108Z"
                  : "M90 78Q116 87 142 78L116 123Z"
              }
              fill="#fafbf8"
            />
            {n === 3 ? (
              <>
                <path
                  d="M88 59 112 104 110 145H123L121 104 144 59 145 83 127 105 116 132 105 105 87 83Z"
                  fill="#f4f5ef"
                />
                <path d="M116 114v24" />
              </>
            ) : n >= 8 ? (
              <>
                <path d="M109 103H124V146H109Z" fill="#f0f2eb" />
                <path d="M87 60 113 97 95 117 76 82Z M145 60 119 97 137 117 156 82Z" />
                {(n === 8 ? [119, 134] : [120]).map((y) => (
                  <circle key={y} cx="116" cy={y} r="2.7" fill="#e9ece4" />
                ))}
              </>
            ) : (
              <>
                <path
                  d={
                    n === 7
                      ? "M87 60 116 128 96 113 76 82Z M145 60 116 128 136 113 156 82Z"
                      : n === 5
                        ? "M87 60 94 103Q116 126 138 103L145 60 146 84 141 116Q116 143 91 116L86 84Z"
                        : "M87 60 91 99 116 127 141 99 145 60 146 84 139 110 116 140 93 110 86 84Z"
                  }
                  fill="#f7f8f3"
                />
                {n === 2 && <path d="M91 99 105 139H127L141 99M105 139l11-12 11 12" />}
                {n === 4 && <path d="m91 108 25 25 22-17-16-9-24 22" />}
                {n === 6 && <path d="m94 103 15 14-5 24h24l-5-24 15-14M109 117l7 11 7-11" />}
              </>
            )}
          </>
        ) : (
          <>
            <path d={outer[n - 1]} fill="#fff" />
            <path
              d={
                n === 7 || n >= 15
                  ? "M80 70Q116 81 152 70L148 108Q139 133 116 133Q93 133 84 108Z"
                  : n === 6 || n === 8
                    ? "M83 72Q116 82 149 72L144 113 116 137 88 113Z"
                    : "M81 72Q116 83 151 72L145 104Q135 126 116 137Q97 126 87 104Z"
              }
              fill="#fafbf8"
            />
            <path d="M80 83Q116 93 152 83" fill="none" />
            {n === 1 && <path d="M116 137v11" />}
            {n === 2 && (
              <path
                d="M71 67 82 70Q116 82 150 70L161 67 157 83 149 80Q116 91 83 80L75 83Z"
                fill="#17241d"
                stroke="#17241d"
              />
            )}
            {(n === 3 || n === 4) && (
              <path d={n === 3 ? "M145 104 107 140M87 104l29 33" : "M151 75 108 145M81 75l43 70"} />
            )}
            {n === 5 && <path d="M81 73 105 144M151 73l-24 71" />}
            {n === 6 && <path d="M83 72 94 135M149 72l-11 63" />}
            {n === 8 && <path d="M88 113h56M96 130l20 7 20-7" />}
            {(n === 9 || n === 13) && (
              <path d="M73 68 118 95 158 72 156 85 115 108 77 85Z" fill="#f1f3ed" />
            )}
            {n === 10 && <path d="M80 91 100 135 116 137 132 135 152 91M100 135l16-14 16 14" />}
            {n === 11 && <path d="M81 72 90 126M151 72l-9 54" />}
            {n === 14 && <path d="M68 71 60 74V92L72 99M164 71l8 3v18l-12 7M77 81q39 12 78 0" />}
            {n >= 15 && (
              <>
                <path
                  d={n === 15 ? "M109 137H123V177H109Z" : "M109 137H123V159H109Z"}
                  fill="#f2f4ee"
                />
                {(n === 15 ? [147, 160, 170] : [148]).map((y) => (
                  <circle key={y} cx="116" cy={y} r="2.2" />
                ))}
              </>
            )}
          </>
        )}
      </g>
    </svg>
  );
}

export function CollarGuide({
  selected,
  onSelect,
  whatsappUrl,
}: {
  selected: number;
  onSelect: (number: number) => void;
  whatsappUrl: string;
}) {
  const [filter, setFilter] = useState("Semua");
  const active = collarReferences.find((c) => c.number === selected)!;
  const visible = collarReferences.filter((c) => filter === "Semua" || c.category === filter);
  return (
    <section className="light-section collar-guide" id="kerah">
      <div className="container">
        <div className="overview-head">
          <div>
            <span className="eyebrow">PILIHAN KERAH JERSEY</span>
            <h2>
              DETAIL KECIL.
              <br />
              KARAKTER BERBEDA.
            </h2>
          </div>
          <p>Pilih bentuk kerah, lalu perbesar untuk melihat bukaan, rib, dan sambungannya.</p>
        </div>
        <div className="collar-guide-layout">
          <div className="collar-guide-preview">
            <Dialog>
              <DialogTrigger asChild>
                <button className="collar-enlarge" aria-label={`Perbesar kerah ${active.name}`}>
                  <CollarMockup collar={active} />
                  <span>Perbesar detail ↗</span>
                </button>
              </DialogTrigger>
              <DialogContent className="collar-guide-dialog">
                <DialogTitle>{active.name}</DialogTitle>
                <DialogDescription>{active.detail}</DialogDescription>
                <CollarMockup collar={active} />
              </DialogContent>
            </Dialog>
            <span className="eyebrow">
              {active.category.toUpperCase()} {active.variant}
            </span>
            <h3>{active.name}</h3>
            <p>{active.detail}</p>
            <small>
              Mockup bentuk kerah. Warna, bahan rib, dan detail akhir disesuaikan bersama admin.
            </small>
            <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Tanya ukuran & kerah ke admin <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div>
            <div className="collar-guide-filters" role="group" aria-label="Bentuk kerah">
              {["Semua", "Classic", "Normal"].map((name) => (
                <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>
                  {name}
                </button>
              ))}
            </div>
            <div className="collar-guide-options" role="group" aria-label="Tipe kerah">
              {visible.map((c) => (
                <button
                  key={c.number}
                  aria-pressed={selected === c.number}
                  onClick={() => onSelect(c.number)}
                >
                  <CollarMockup collar={c} />
                  <span>
                    <small>{c.category === "Classic" ? "C" : "N"}</small>
                    {c.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
