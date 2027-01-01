// Même trait sur la fiche imprimée, dans le PDF et devant le carnet ouvert.
import type { PaperModel } from "../lib/paper";

export type Stroke = [path: string, fill?: string, color?: string];
export const pen = "#16494b";
const honey = "#f8cd76", mint = "#a9dfca", paper = "#fffdf7", coral = "#f19974";
const sheet: Stroke[] = [
  ["M14 21 Q9 13 27 12 L79 8 Q85 8 86 15 L93 81 Q94 87 85 88 L27 94 Q20 95 19 88Z", mint],
  ["M14 17 Q14 13 19 12 L77 6 Q82 5 83 11 L90 78 Q90 82 85 83 L23 90 Q18 90 18 86Z", paper],
  ["M30 12 L36 86", undefined, coral],
  ["M11 26 Q11 20 24 22 M12 42 Q12 36 25 38 M13 58 Q13 52 26 54 M14 74 Q14 68 27 70"],
  ["M39 27 Q56 24 71 24 M40 39 L63 36 M42 51 Q59 48 73 49 M42 64 L56 62"],
];
const pencil: Stroke[] = [
  ["M66 74 L69 59 L96 14 Q99 8 105 13 L109 16 Q112 18 108 24 L80 68Z", honey],
  ["M93 20 L97 13 Q100 8 108 15 Q112 18 109 23 L106 28Z", coral],
  ["M69 59 L80 68 L66 74Z", paper],
  ["M67 68 L72 71 L66 74Z", pen],
  ["M76 58 L96 26 M55 73 L49 71 M60 81 L56 85 M59 64 L55 58"],
];
const sketches: Record<PaperModel["drawing"], Stroke[]> = {
  book: [...sheet, ...pencil],
  memo: [
    ["M10 19 L83 7 Q87 6 88 11 L98 67 L20 80Z", honey],
    ["M22 27 L108 20 Q112 20 112 26 L116 80 Q116 85 111 85 L25 91Z", paper],
    ["M68 26 L70 86 M31 42 L56 40 M32 52 L49 51 M34 70 L56 68"],
    ["M80 53 L89 62 L105 39", undefined, "#157863"],
    ["M42 14 Q54 0 74 9 M68 2 L75 9 L66 13"],
  ],
  breath: [
    ["M11 18 L46 10 L78 18 L110 10 L113 80 L80 88 L48 80 L13 88Z", paper],
    ["M46 10 L78 18 L80 88 L48 80Z", mint],
    ["M25 35 L25 58 M34 33 L34 56 M55 52 Q63 36 70 52 M54 60 Q63 45 71 60"],
    ["M87 49 L94 56 L105 36", undefined, "#157863"],
    ["M22 72 L36 69 M54 70 L72 75 M88 73 L105 68"],
  ],
  contact: [...sheet,
    ["M62 43 Q56 33 67 31 L74 30 Q80 32 81 42 L76 48 Q80 61 91 64 L97 57 Q109 57 112 65 L108 77 Q104 83 92 79 Q71 70 62 43Z", mint],
    ["M91 31 Q103 33 104 46 M95 21 Q114 24 115 42"],
  ],
  chairs: [
    ["M12 30 Q16 25 22 29 L27 56 L47 57 Q53 58 51 67 L17 68Z", honey],
    ["M99 24 Q106 22 109 26 L104 64 L71 64 Q66 56 73 54 L96 52Z", mint],
    ["M21 68 L18 90 M44 68 L48 88 M77 65 L73 86 M99 65 L103 88"],
    ["M32 13 Q48 4 72 12 Q85 18 79 30 Q76 36 59 37 L46 46 L47 36 Q21 33 32 13Z", paper],
    ["M43 22 L44 22 M55 21 L56 21 M67 22 L68 22"],
  ],
  landscape: [
    ["M11 20 L103 12 L110 80 L18 88Z", paper],
    ["M17 63 Q44 29 63 58 Q87 34 107 52 L110 80 L18 88Z", mint],
    ["M46 37 C46 20 70 19 70 35 C70 50 47 51 46 37Z", honey],
    ["M28 71 Q68 43 99 68 M10 10 L4 4 M17 8 L16 1 M110 9 L116 5"],
  ],
  calendar: [
    ["M12 22 L104 14 L110 84 L17 90Z", paper],
    ["M12 22 L104 14 L106 34 L14 42Z", honey],
    ["M29 26 Q21 6 34 10 Q39 11 38 19 M78 21 Q71 2 85 6 Q89 7 88 16"],
    ["M19 56 L101 49 M21 70 L102 63 M37 45 L40 84 M60 43 L63 82 M82 41 L85 80", undefined, "#6d9790"],
    ["M42 61 Q48 70 50 66 L67 44 M69 75 L75 79 L90 62", undefined, pen],
    ["M41 56 C34 43 58 34 62 47 C65 63 43 64 41 56Z", mint],
  ],
  watch: [
    ["M32 29 L20 19 L29 10 L40 22 M78 25 L87 13 L99 22 L86 34", coral],
    ["M53 22 L54 10 L47 9 L47 4 L72 4 L72 10 L65 10 L65 23", honey],
    ["M59 16 C113 15 114 94 58 95 C4 95 3 18 59 16Z", mint],
    ["M59 23 C102 22 103 87 58 88 C15 88 14 24 59 23Z", paper],
    ["M59 55 L58 25 Q88 25 90 53Z", honey],
    ["M59 31 L59 55 L76 63 M32 55 L36 55 M59 78 L59 82 M81 54 L85 54 M7 39 L2 33 M9 27 L6 18 M105 32 L113 23 M109 43 L118 39"],
  ],
  cards: [
    ["M11 17 Q10 13 18 12 L88 7 L91 52 L32 56 L18 70 L20 56 L12 57Z", honey],
    ["M23 27 L69 22 M24 39 Q44 36 58 36"],
    ["M39 45 Q39 40 47 40 L110 36 L112 79 L101 79 L104 93 L88 81 L41 85Z", paper],
    ["M53 55 Q76 51 98 52 M54 67 L82 64 M96 20 L102 9 M102 26 L113 20"],
  ],
  lens: [...sheet,
    ["M84 59 L111 81 Q116 87 108 92 Q104 94 100 89 L78 66Z", honey],
    ["M71 23 C104 21 107 72 72 73 C39 74 35 25 71 23Z", mint],
    ["M70 29 C96 28 99 66 72 67 C45 69 44 31 70 29Z", paper],
    ["M60 46 Q63 36 72 37 M96 23 L103 15 M101 32 L113 30"],
  ],
  plant: [
    ["M26 61 L90 59 L80 90 Q58 96 37 91Z", coral],
    ["M23 55 L94 54 L93 65 L23 68Z", honey],
    ["M58 54 Q58 28 79 16 Q64 23 58 43 Q52 26 32 23"],
    ["M54 39 Q17 45 14 14 Q50 8 54 39Z M64 33 Q69 5 103 8 Q96 42 64 33Z", mint],
    ["M31 24 Q50 30 55 39 M66 32 Q71 25 87 17 M108 45 L108 33 M102 39 L114 39 M13 54 L13 44 M8 49 L18 49"],
  ],
};

export function sketch(kind: PaperModel["drawing"]): Stroke[] {
  return [
    ["M7 68 C-5 25 43 5 75 13 C122 22 124 72 99 87 C68 103 12 95 7 68Z", "#f7edd1", "none"],
    ...sketches[kind],
  ];
}
