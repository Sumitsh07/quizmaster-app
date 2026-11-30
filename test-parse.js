const line = "`A. 25 B. 27 C. 29 D. 31`";
const line2 = "**A.** 25 **B.** 27 **C.** 29 **D.** 31";

function cleanLine(l) {
  // strip markdown backticks, bold/italic markers
  return l.replace(/[`*_]/g, '').trim();
}

const optRegex = /(?:^|\s+)(?:\(?([A-Da-d])[\).])\s*([^\s].*?)(?=(?:\s+(?:\(?[A-Da-d][\).]))|$)/g;

console.log('line 1 matches:', [...cleanLine(line).matchAll(optRegex)].map(m => ({ l: m[1], text: m[2].trim() })));
console.log('line 2 matches:', [...cleanLine(line2).matchAll(optRegex)].map(m => ({ l: m[1], text: m[2].trim() })));
