// Рисунок для первого экрана: стройка на фоне Ала-Тоо. Чистый SVG, цвета берутся из globals.css,
// поэтому в тёмной теме сцена становится вечерней. Декоративный, скринридеры его пропускают.

const FLOORS = 7;
const FLOOR_H = 48;
const BASE = 520;
const BX = 1010; // левый край здания
const BAYS = 5;
const BAY_W = 52;
const DONE = 4; // сколько нижних этажей уже с фасадом

function Building() {
  const w = BAYS * BAY_W;
  return (
    <g>
      {Array.from({ length: FLOORS }, (_, f) => {
        const y = BASE - (f + 1) * FLOOR_H;
        const done = f < DONE;
        return (
          <g key={f}>
            {done && <rect x={BX} y={y} width={w} height={FLOOR_H} fill="var(--concrete)" />}
            {Array.from({ length: BAYS }, (_, b) =>
              done ? (
                <g key={b}>
                  <rect x={BX + b * BAY_W + 11} y={y + 14} width={30} height={26} fill="var(--glass)" />
                  <rect x={BX + b * BAY_W + 25} y={y + 14} width={2} height={26} fill="var(--concrete)" />
                </g>
              ) : null,
            )}
            {!done &&
              Array.from({ length: BAYS + 1 }, (_, b) => (
                <rect key={b} x={BX + b * BAY_W - (b === BAYS ? 8 : 0)} y={y} width={8} height={FLOOR_H} fill="var(--concrete-shade)" />
              ))}
            <rect x={BX - 5} y={y} width={w + 10} height={7} fill={done ? "var(--concrete-shade)" : "var(--concrete)"} />
          </g>
        );
      })}
      {/* Теневая сторона готовых этажей */}
      <rect x={BX + w} y={BASE - DONE * FLOOR_H + 7} width={26} height={DONE * FLOOR_H - 7} fill="var(--concrete-shade)" />
      {/* Арматура над верхней плитой */}
      {Array.from({ length: BAYS + 1 }, (_, b) => (
        <path
          key={b}
          d={`M${BX + b * BAY_W + (b === BAYS ? -7 : 1)} ${BASE - FLOORS * FLOOR_H}v-20m6 20v-20`}
          stroke="var(--hill)"
          strokeWidth={2}
        />
      ))}
      {/* Ограждение на верхних этажах */}
      <rect x={BX - 5} y={BASE - (DONE + 1) * FLOOR_H + 25} width={w + 10} height={23} fill="#f2762e" />
      <path d={`M${BX - 5} ${BASE - (DONE + 1) * FLOOR_H + 36}h${w + 10}`} stroke="#fff" strokeWidth={3} strokeDasharray="14 14" />
      {/* Леса слева */}
      <g stroke="var(--hill)" strokeWidth={3} fill="none">
        <path d={`M${BX - 46} ${BASE}V${BASE - 5 * FLOOR_H}M${BX - 12} ${BASE}V${BASE - 5 * FLOOR_H}`} />
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M${BX - 50} ${BASE - (i + 1) * FLOOR_H + 12}h44M${BX - 46} ${BASE - i * FLOOR_H}l34 ${-FLOOR_H + 12}`} />
        ))}
      </g>
    </g>
  );
}

function Crane() {
  const x = 1360;
  const top = 96;
  const lattice = Array.from({ length: 19 }, (_, i) => {
    const y = BASE - i * 22;
    return `M${x} ${y}L${i % 2 ? x : x + 24} ${y}M${i % 2 ? x + 24 : x} ${y}L${i % 2 ? x : x + 24} ${y - 22}`;
  }).join("");
  const jib = Array.from({ length: 14 }, (_, i) => {
    const jx = x - i * 24;
    return `M${jx} ${top}l-12 -20l-12 20`;
  }).join("");
  return (
    <g fill="none" stroke="#e8590c" strokeWidth={4} strokeLinejoin="round">
      <path d={`M${x} ${BASE}V${top}M${x + 24} ${BASE}V${top}`} strokeWidth={5} />
      <path d={lattice} strokeWidth={2.5} />
      <path d={jib} strokeWidth={2.5} />
      <path d={`M${x + 24} ${top}H${x - 336}M${x - 12} ${top - 20}H${x - 324}`} />
      <path d={`M${x + 24} ${top}h104M${x} ${top - 20}L${x + 12} ${top - 64}L${x + 24} ${top}`} />
      <path d={`M${x + 12} ${top - 64}L${x - 200} ${top - 20}M${x + 12} ${top - 64}L${x + 118} ${top}`} strokeWidth={2} />
      <rect x={x + 88} y={top} width={38} height={36} fill="var(--hill)" stroke="none" />
      <rect x={x - 30} y={top + 6} width={30} height={34} fill="#e8590c" stroke="none" />
      <rect x={x - 26} y={top + 11} width={16} height={16} fill="var(--sky)" stroke="none" />
      <g className="crane-trolley">
        <rect x={x - 304} y={top - 2} width={28} height={9} fill="var(--ground)" stroke="none" />
        <path d={`M${x - 290} ${top + 6}V${top + 26}M${x - 290} ${top + 26}l-34 18M${x - 290} ${top + 26}l34 18`} stroke="var(--ground)" strokeWidth={2} />
        <rect x={x - 334} y={top + 44} width={88} height={10} fill="var(--concrete)" stroke="var(--concrete-shade)" strokeWidth={2} />
      </g>
    </g>
  );
}

function Excavator() {
  return (
    <g transform="translate(700 520)">
      {/* Куча грунта */}
      <path d="M-170 0L-128 -34L-104 -40L-70 -16L-48 0Z" fill="var(--hill)" />
      {/* Стрела и ковш */}
      <path d="M62 -58L14 -128L-58 -92L-46 -78L10 -106L44 -48Z" fill="#e8590c" />
      <path d="M-62 -98L-46 -88L-74 -44L-86 -50Z" fill="#c24705" />
      <path d="M-92 -54L-66 -44Q-62 -18 -88 -14L-108 -26Q-92 -32 -92 -54Z" fill="var(--ground)" />
      {/* Кузов и кабина */}
      <path d="M36 -38H142Q148 -38 148 -46V-62Q148 -72 136 -72H96V-38Z" fill="#e8590c" />
      <path d="M48 -38V-104Q48 -110 54 -110H88Q96 -110 96 -102V-38Z" fill="#c24705" />
      <path d="M55 -102H80V-64H55Z" fill="var(--sky)" />
      {/* Гусеницы */}
      <rect x="22" y="-30" width="130" height="30" rx="15" fill="var(--ground)" />
      {[40, 63, 87, 111, 134].map((x) => (
        <circle key={x} cx={x} cy={-15} r={7} fill="var(--mount-near)" />
      ))}
    </g>
  );
}

function House() {
  return (
    <g>
      <rect x="1470" y="436" width="110" height="84" fill="var(--concrete)" />
      <path d="M1456 440L1525 384L1594 440Z" fill="#c24705" />
      <rect x="1486" y="458" width="26" height="26" fill="var(--glass)" />
      <rect x="1534" y="466" width="26" height="54" fill="var(--hill)" />
    </g>
  );
}

export function HeroScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 560" preserveAspectRatio="xMaxYMax slice" className={className} aria-hidden="true">
      {/* Дальний хребет со снегом */}
      <path d="M0 440L90 392L170 414L290 338L380 392L470 372L560 388L690 282L770 320L860 200L960 292L1050 222L1150 306L1270 190L1390 296L1480 238L1600 318V560H0Z" fill="var(--mount-far)" />
      <path d="M690 282L738 305L716 304L700 320L684 306L664 318L648 316ZM860 200L926 260L896 254L874 280L852 250L824 268L812 256ZM1050 222L1110 272L1080 266L1056 288L1036 262L1006 262ZM1270 190L1344 255L1310 250L1284 280L1260 246L1226 258L1212 250ZM1480 238L1545 281L1514 278L1488 296L1466 272L1432 268Z" fill="var(--snow)" />
      {/* Ближние горы и холмы */}
      <path d="M0 470L140 430L300 456L430 396L560 440L700 356L820 418L950 346L1100 424L1230 362L1380 436L1500 372L1600 410V560H0Z" fill="var(--mount-near)" />
      <path d="M0 500L220 474L460 494L720 456L980 490L1240 458L1600 482V560H0Z" fill="var(--hill)" opacity=".55" />
      <House />
      <Excavator />
      <Building />
      <Crane />
      <rect y="518" width="1600" height="42" fill="var(--ground)" />
    </svg>
  );
}
