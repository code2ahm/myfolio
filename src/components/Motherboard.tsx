// Each face is drawn once. CSS projects the faces and their edges in 3D.
function Traces() {
  return (
    <g className="pcb-traces" fill="none" stroke="currentColor" strokeWidth="1.4">
      {[0, 180].map(angle => (
        <g key={angle} transform={`rotate(${angle} 180 120)`}>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M130 ${90 + i * 10}h${-26 - i * 4}l-24 -24H${20 + i * 4}`} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${144 + i * 10} 72v-17l${-20 + i * 5} -20V15`} />
          ))}
          <path className="pcb-signal" strokeDasharray="120 120" strokeWidth="3" stroke="#97ffea" d="M130 110H96L72 86H28M164 72V55L154 35V15" />
          <circle cx="28" cy="86" r="4" fill="currentColor" />
          <circle cx="154" cy="15" r="4" fill="currentColor" />
          <path d="M20 45h66l12 12h18l8 8M22 190h40l24-24h35M22 201h50l24-24h28" />
        </g>
      ))}
    </g>
  );
}

function Processor() {
  return (
    <>
      <Traces />
      <rect x="114" y="54" width="132" height="132" rx="10" fill="#09141f" stroke="#dbb471" strokeWidth="12" strokeDasharray="2 4" />
      <rect x="121" y="61" width="118" height="118" rx="9" fill="#234553" stroke="currentColor" strokeWidth="3" />
      <rect x="130" y="70" width="100" height="100" rx="6" fill="#040a10" />
      {[0, 180].map(angle => (
        <g key={angle} transform={`rotate(${angle} 180 120)`}>
          <rect x="26" y="142" width="54" height="26" rx="3" fill="#08121a" stroke="#92abb9" />
          <path d="M34 149h38m-38 6h38m-38 6h38" stroke="#567280" strokeWidth="3" />
          <path d="M54 25h42" stroke="#ffbf78" strokeWidth="7" strokeDasharray="6 6" />
        </g>
      ))}
    </>
  );
}

function Memory() {
  return (
    <>
      <Traces />
      <path d="M22 76H338M22 172H338" stroke="#050e18" strokeWidth="80" />
      <path d="M20 76H340M20 172H340" stroke="#8aabbc" strokeWidth="5" strokeDasharray="6 4" />
    </>
  );
}

function Modules() {
  return (
    <>
      {[36, 132].map(y => (
        <g key={y} transform={`translate(30 ${y})`}>
          <rect width="300" height="72" rx="5" fill="url(#pcb-metal)" stroke="#73dcca" strokeWidth="2" />
          <path d="M12 67h276" stroke="#e9c582" strokeWidth="8" strokeDasharray="4 3" />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={`translate(${12 + i * 40} 10)`}>
              <path d="M3 0h26M3 44h26" stroke="#adbdc5" strokeWidth="7" strokeDasharray="2 3" />
              <rect width="32" height="44" rx="3" fill="url(#pcb-silicon)" stroke="#668795" />
              <path d="M6 12h19M6 17h12" stroke="#567780" strokeWidth="2" />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

function Display() {
  return (
    <g>
      <path d="M0 38H360M80 38v202" stroke="#50949c" strokeWidth="2" />
      <path d="M18 19h48" stroke="#7df5da" strokeWidth="10" strokeDasharray="9 7" />
      <path d="M18 64h46M18 84h30M18 104h38M18 124h26" stroke="#67939e" strokeWidth="6" />
      <rect x="104" y="60" width="143" height="12" rx="6" fill="#d3fff7" />
      <rect x="104" y="84" width="92" height="6" rx="3" fill="#7ea5b6" />
      <rect x="94" y="111" width="247" height="98" rx="8" fill="#061324" />
    </g>
  );
}

function Chart() {
  return (
    <g>
      <rect x="94" y="111" width="247" height="98" rx="8" fill="url(#pcb-glass)" stroke="#98ffee" />
      <path d="M105 198v-80m0 80h135" fill="none" stroke="#537482" strokeWidth="2" />
      {[26, 50, 38, 62, 48, 80].map((h, i) => (
        <rect key={i} className="pcb-bar" x={116 + i * 20} y={198 - h} height={h} width="13" rx="3" fill="currentColor" />
      ))}
      <circle cx="294" cy="146" r="32" fill="none" stroke="#275461" strokeWidth="12" />
      <circle cx="294" cy="146" r="32" fill="none" stroke="#a2ffea" strokeWidth="12" strokeDasharray="142 202" />
      <path d="M210 100l10 46 9-14 13 16 9-7-13-16 17-3Z" fill="white" stroke="#102330" strokeWidth="3" />
    </g>
  );
}

function Chip() {
  return (
    <g>
      <rect x="128" y="68" width="104" height="104" rx="8" fill="url(#pcb-metal)" stroke="#e3fff9" strokeWidth="2" />
      <rect x="136" y="76" width="88" height="88" rx="5" fill="url(#pcb-silicon)" stroke="#5fffe6" strokeWidth="2" />
      <path d="M163 104l-17 16 17 16m34-32 17 16-17 16m-10-39-14 46" stroke="#adfff2" strokeWidth="6" fill="none" />
      <path d="M150 156h60" stroke="#74fff7" strokeDasharray="2 4" strokeWidth="3" />
    </g>
  );
}

// Extrude each package from its footprint in the board's 360 x 240 coordinates.
const packages = [
  [[94, 111, 247, 98]],
  [[128, 68, 104, 104]],
  [[30, 36, 300, 72], [30, 132, 300, 72]],
];

const faces = [
  { Base: Memory, Detail: Modules, layer: 2 },
  { Base: Processor, Detail: Chip, layer: 1 },
  { Base: Display, Detail: Chart, layer: 0 },
];

export default function Motherboard({ active }: { active: number }) {
  return (
    <div className="pcb" aria-hidden="true" data-active={active}>
      <svg width="0" height="0" className="pcb-materials">
        <defs>
          <linearGradient id="pcb-metal" x2="1" y2=".4">
            <stop stopColor="#55778c" />
            <stop offset=".32" stopColor="#d1edec" />
            <stop offset=".5" stopColor="#68899a" />
            <stop offset=".76" stopColor="#96babf" />
            <stop offset="1" stopColor="#456478" />
          </linearGradient>
          <linearGradient id="pcb-silicon" x2=".8" y2="1">
            <stop stopColor="#314659" />
            <stop offset=".52" stopColor="#142637" />
            <stop offset="1" stopColor="#040c17" />
          </linearGradient>
          <linearGradient id="pcb-glass" x2=".85" y2=".5">
            <stop stopColor="#226073" />
            <stop offset=".6" stopColor="#123447" />
            <stop offset="1" stopColor="#091423" />
          </linearGradient>
        </defs>
      </svg>
      {faces.map(({ Base, Detail, layer }) => (
        <div key={layer} data-layer={layer} className={`pcb-layer pcb-layer-${layer}`}>
          <div className="pcb-plane">
            <svg viewBox="0 0 360 240">
              <Base />
              {layer !== 0 && [15, 345].map(x => [15, 225].map(y => (
                <circle key={x + "-" + y} cx={x} cy={y} r="7" fill="#07121c" stroke="#afbec5" strokeWidth="3" />
              )))}
              <path d="M0 239H359V0" fill="none" stroke="#c5fffb" strokeWidth="2" />
            </svg>
            {packages[layer].map(([x,y,w,h]) => (
              <div key={y} className="pcb-package" style={{
                left: x / 360 * 100 + "%", top: y / 240 * 100 + "%",
                width: w / 360 * 100 + "%", height: h / 240 * 100 + "%",
              }}>
                <i /><i /><i /><i />
              </div>
            ))}
            <svg className="pcb-detail" viewBox="0 0 360 240">
              <Detail />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
