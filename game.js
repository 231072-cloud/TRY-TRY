let stageNum = 0,
    stageEl = document.getElementById("stage"),
    hintEl = document.getElementById("hint"),
    feedbackEl = document.getElementById("feedback"),
    answerEl = document.getElementById("answer"),
    submitBtn = document.getElementById("submitBtn");

// مفاتيح المرحلة الأولى
let keys = [
    [3, 5, 9, 11, 57],
    [2, 57, 7, 13, 3]
];
let xorKey = keys[0][4],
    offset = keys[1][4],
    keyNoise = [17, 33, 9, 4];

// البيانات المشفرة للمرحلة الأولى
let enc1_obf = [115, 79, 96, 122];

// دوال فك التشفير المرحلة الأولى
function unnoise(a) {
    return a.map((v, i) => v ^ keyNoise[i % keyNoise.length]);
}

function coreDecryptFromObf(a) {
    return unnoise(a).map(n => String.fromCharCode((n ^ xorKey) - offset)).join("");
}

// جدول الحروف A=0 ... Z=25
const mappingTable = `<table>
<tr><td>A=0</td><td>B=1</td><td>C=2</td><td>D=3</td><td>E=4</td><td>F=5</td><td>G=6</td><td>H=7</td></tr>
<tr><td>I=8</td><td>J=9</td><td>K=10</td><td>L=11</td><td>M=12</td><td>N=13</td><td>O=14</td><td>P=15</td></tr>
<tr><td>Q=16</td><td>R=17</td><td>S=18</td><td>T=19</td><td>U=20</td><td>V=21</td><td>W=22</td><td>X=23</td></tr>
<tr><td>Y=24</td><td>Z=25</td></tr>
</table>`;

// دالة Shift الحسابي للمرحلة الثانية
function shiftDecrypt(pairs) {
    return pairs.map(([letter, shift]) => {
        let code = letter.toUpperCase().charCodeAt(0) - 65;
        code = (code + shift) % 26;
        return String.fromCharCode(code + 65);
    }).join("");
}

// الأزواج للمرحلة الثانية كما طلبت
const stage2Pairs = [['A', 1], ['C', 13], ['S', 8], ['E', 16], ['S', 0]];

// مراحل اللعبة
const stages = [
    { // المرحلة 1
        content: `<p>🕶️ Stage 1 — DARK MATRIX</p>${mappingTable}
                  <div class="inner-box">Encrypt: <strong>CRPT</strong></div>
                  <p>Key Matrix:</p>
                  <table><tr><td>3</td><td>1</td></tr><tr><td>6</td><td>5</td></tr></table>`,
        hint: "Enter encrypted word",
        check: a => a.toUpperCase().trim() === coreDecryptFromObf(enc1_obf)
    },
    { // المرحلة 2
        content: `<p>🧬 Stage 2 — DARK SHIFT</p>${mappingTable}
                  <div class="inner-box">
                  ${stage2Pairs.map(([l, s]) => `(${l},${s})`).join(' , ')}
                  </div>
                  <p>Shift each letter by the number to get the final word</p>`,
        hint: "Add the numbers to the letters (A=0) to reveal the final word",
        check: a => a.toUpperCase().trim() === "BPLUS"
    }
];

// الرسالة النهائية
const finalMessage = "مبارك لقد اجتزت الجدار الرقمي اذهب الى اقرب مدينة ساحلية ولا تنسى الاجابة الاخيرة";

// عرض المرحلة الحالية
function showStage() {
    const a = stages[stageNum];
    stageEl.innerHTML = a.content;
    hintEl.innerText = a.hint;
    feedbackEl.innerHTML = "";
    answerEl.value = "";
}

// التحقق من الإجابة
function checkAnswer() {
    const a = stages[stageNum];
    if (a.check(answerEl.value)) {
        feedbackEl.innerHTML = "<p class='success'>✔ ACCESS GRANTED</p>";
        stageNum++;
        if (stageNum < stages.length) {
            setTimeout(showStage, 700);
        } else {
            // عرض الرسالة النهائية بعد المرحلة الثانية
            stageEl.innerHTML = `<div class="box" style="direction:rtl;text-align:center;">
                                 <strong>${finalMessage}</strong></div>`;
            answerEl.style.display = "none";
            submitBtn.style.display = "none";
            hintEl.innerText = "";
        }
    } else {
        feedbackEl.innerHTML = "<p class='error'>✖ DENIED</p>";
    }
}

// الأحداث
submitBtn.onclick = checkAnswer;
answerEl.addEventListener("keypress", e => {
    if (e.key === "Enter") checkAnswer();
});

// بدء اللعبة
showStage();