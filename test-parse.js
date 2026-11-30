const testSingleLineOpts = `
1. What is capital of India?
A) Delhi
B) Mumbai
C) Kolkata
D) Chennai
Ans: A

2. Water formula kya hai?
A) CO2
B) H2O
C) O2
D) NaCl
Ans: B
`;

const testAllOnOneLine = `
If H = 17, I = 19, J = 21, then M = ? (SSC CGL 2025)

A. 25 B. 27 C. 29 D. 31

In a code language, CHAIR becomes BGBHQ. What is the code for STOOL? (SSC CGL 2025)

A. RSNNK B. RSTNK C. RSNOK D. QSNKK
`;

function parseBulk(raw){
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
  const questions = [];
  let currentQ = null;

  const optRegex = /(?:^|\s+)(?:\(?([A-Da-d])[\).])\s*([^\s].*?)(?=(?:\s+(?:\(?[A-Da-d][\).]))|$)/g;
  const ansRegex = /^(?:ans(?:wer)?|उत्तर|sahi\s*jawab|key|correct)\s*[:\-\.]?\s*([A-Da-d])/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const ansMatch = line.match(ansRegex);
    if (ansMatch) {
      if (currentQ) currentQ.correctAnswer = ansMatch[1].toUpperCase();
      continue;
    }

    const optMatches = [...line.matchAll(optRegex)];
    if (optMatches.length > 0) {
      if (!currentQ) {
        currentQ = { text: 'Question', options: [], correctAnswer: '' };
        questions.push(currentQ);
      }
      for (const m of optMatches) {
        const letter = m[1].toUpperCase();
        const text = m[2].trim();
        const idx = letter.charCodeAt(0) - 65;
        if (idx >= 0 && idx < 10) currentQ.options[idx] = text;
        else currentQ.options.push(text);
      }
      continue;
    }

    if (currentQ && currentQ.options.length > 0) {
      currentQ = { text: line, options: [], correctAnswer: '' };
      questions.push(currentQ);
    } else if (currentQ && currentQ.options.length === 0) {
      if (!currentQ.text.includes('?') && (currentQ.text.toLowerCase().includes('question') || currentQ.text.length < 15)) {
        currentQ.text = line;
      } else {
        currentQ.text += ' ' + line;
      }
    } else {
      currentQ = { text: line, options: [], correctAnswer: '' };
      questions.push(currentQ);
    }
  }

  return questions.map(q => {
    q.options = q.options.filter(o => o !== undefined && o !== null && o.trim() !== '');
    q.text = q.text.replace(/^(?:Q\.?\s*\d+|\d+)[\.\)\-\:]\s*/i, '').trim();
    return q;
  }).filter(q => q.text && (q.options.length > 0 || q.text.length > 3));
}

console.log('--- Format 1: Individual lines ---');
console.log(JSON.stringify(parseBulk(testSingleLineOpts), null, 2));

console.log('--- Format 2: Multiple options per line ---');
console.log(JSON.stringify(parseBulk(testAllOnOneLine), null, 2));
