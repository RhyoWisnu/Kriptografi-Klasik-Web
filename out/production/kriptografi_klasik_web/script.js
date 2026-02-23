const mod = (n, m) => ((n % m) + m) % m;
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// 1. VIGENERE CIPHER
function vigenere(text, key, encrypt = true) {
    let result = "";
    key = key.toUpperCase().replace(/[^A-Z]/g, "");
    if (!key) return "Kunci Vigenere harus huruf!";

    let keyIdx = 0;
    for (let char of text.toUpperCase()) {
        if (alphabet.includes(char)) {
            let p = alphabet.indexOf(char);
            let k = alphabet.indexOf(key[keyIdx % key.length]);
            let res = encrypt ? (p + k) % 26 : (p - k + 26) % 26;
            result += alphabet[res];
            keyIdx++;
        } else result += char;
    }
    return result;
}

// 2. AFFINE CIPHER
function affine(text, a, b, encrypt = true) {
    const modInverse = (a, m) => {
        for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
        return null;
    };

    let invA = modInverse(a, 26);
    if (!invA) return "Error: 'a' harus relatif prima dengan 26!";

    return text.toUpperCase().split("").map(char => {
        if (alphabet.includes(char)) {
            let p = alphabet.indexOf(char);
            return encrypt
                ? alphabet[(a * p + b) % 26]
                : alphabet[mod(invA * (p - b), 26)];
        }
        return char;
    }).join("");
}

// --- 3. PLAYFAIR CIPHER (Standard 5x5, I/J merge) ---
function playfair(text, key, encrypt = true) {
    let tableKey = [...new Set((key.toUpperCase() + alphabet).replace(/J/g, "I").replace(/[^A-Z]/g, ""))].slice(0, 25);
    let matrix = [];
    while(tableKey.length) matrix.push(tableKey.splice(0, 5));

    text = text.toUpperCase().replace(/J/g, "I").replace(/[^A-Z]/g, "");
    let preparedText = "";
    for(let i=0; i<text.length; i++) {
        preparedText += text[i];
        if (text[i] === text[i+1]) preparedText += "X";
    }
    if (preparedText.length % 2 !== 0) preparedText += "X";

    const find = (c) => {
        for(let r=0; r<5; r++) for(let col=0; col<5; col++) if(matrix[r][col] === c) return [r, col];
    };

    let res = "";
    for(let i=0; i<preparedText.length; i+=2) {
        let [r1, c1] = find(preparedText[i]), [r2, c2] = find(preparedText[i+1]);
        let shift = encrypt ? 1 : 4;
        if (r1 === r2) {
            res += matrix[r1][(c1+shift)%5] + matrix[r2][(c2+shift)%5];
        } else if (c1 === c2) {
            res += matrix[(r1+shift)%5][c1] + matrix[(r2+shift)%5][c2];
        } else {
            res += matrix[r1][c2] + matrix[r2][c1];
        }
    }
    return res;
}

// --- 4. HILL CIPHER (2x2 Matrix) ---
function hill(text, m, encrypt = true) {
    text = text.toUpperCase().replace(/[^A-Z]/g, "");
    if (text.length % 2 !== 0) text += "X";

    let matrix = m;
    if (!encrypt) {
        let det = mod(matrix[0][0]*matrix[1][1] - matrix[0][1]*matrix[1][0], 26);
        let invDet = 0;
        for(let i=1; i<26; i++) if((det*i)%26 === 1) { invDet = i; break; }
        if (!invDet) return "Matriks tidak punya invers!";
        matrix = [
            [mod(m[1][1]*invDet, 26), mod(-m[0][1]*invDet, 26)],
            [mod(-m[1][0]*invDet, 26), mod(m[0][0]*invDet, 26)]
        ];
    }

    let res = "";
    for(let i=0; i<text.length; i+=2) {
        let p = [alphabet.indexOf(text[i]), alphabet.indexOf(text[i+1])];
        res += alphabet[(matrix[0][0]*p[0] + matrix[0][1]*p[1]) % 26];
        res += alphabet[(matrix[1][0]*p[0] + matrix[1][1]*p[1]) % 26];
    }
    return res;
}

// --- 5. ENIGMA CIPHER (Simplified) ---
function enigma(text, startPos) {
    const rotor = "EKMFLGDQVZNTOWYHXUSPAIBRCJ";
    const reflector = "YRUHQSLDPXNGOKMIEBFZCWVJAT";

    return text.toUpperCase().replace(/[^A-Z]/g, "").split("").map((c, i) => {
        let shift = (startPos + i) % 26;
        let idx = (alphabet.indexOf(c) + shift) % 26;
        let contact = rotor[idx];
        let reflected = reflector[alphabet.indexOf(contact)];
        return alphabet[mod(rotor.indexOf(reflected) - shift, 26)];
    }).join("");
}

// --- GUI HANDLER ---
function process(isEncrypt) {
    const algo = document.getElementById('algo').value;
    const input = document.getElementById('input').value;
    const key = document.getElementById('key').value;
    let result = "";

    try {
        switch(algo) {
            case 'vigenere': result = vigenere(input, key, isEncrypt); break;
            case 'affine': result = affine(input, 5, 8, isEncrypt); break; // Default a=5, b=8
            case 'playfair': result = playfair(input, key, isEncrypt); break;
            case 'hill': result = hill(input, [[3,3],[2,5]], isEncrypt); break; // Default matrix
            case 'enigma': result = enigma(input, parseInt(key) || 0); break;
        }
        document.getElementById('output').value = result;
    } catch (e) {
        alert("Terjadi kesalahan: " + e.message);
    }
}

// --- FILE HANDLER (Untuk Gambar/Video ke Base64) ---
function handleFileUpload(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById('input').value = e.target.result;
    };
    reader.readAsDataURL(file);
}