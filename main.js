
//X: 0   1   2   3   4
//Y:
//0   [ '░', '░', 'O', '░', '░' ]
//1   [ '░', '*', '░', '░', '░' ]  <-- startX = 1, startY = 1 (จุดเกิดผู้เล่น)
//2   [ '░', '░', '░', '^', '░' ]  <-- hatX = 3, hatY = 2 (จุดเกิดหมวก)
//3   [ 'O', '░', '░', '░', '░' ]
//4   [ '░', '░', 'O', '░', '░' ]

//prompt-sync เพื่อใช้รับ Input จากผู้เล่นผ่าน Terminal
const prompt = require('prompt-sync')({sigint: true});

// กำหนดตัวแปรเพื่อเก็บสัญลักษณ์ต่างๆโดยใช้ตัวแปรคงที่ เพื่อใช้ง่าย
const hat = '^';
const hole = 'O';
const fieldCharacter = '░';
const pathCharacter = '*';

class Field {
 // ใช้ constructor เพื่อเป็นฟังก์ชั่นที่ทำงานทันทีเมื่อสร้าง object
  constructor(field, startX = 0, startY = 0) {
    this.field = field;  //this.field  two-dimensional array appear[['*', '░', 'O'], ['░', '^', '░']]
    this.locationX = startX;
    this.locationY = startY;
  }

  print() {
  // ใช้ print เพื่อโชว์แผนที่ใน terminal
    const formattedField = this.field.map(row => row.join('')).join('\n');
    console.log(formattedField);
  }
  //Method การเคลื่อนที่
  //ตอนเข้าถึงตำแหน่งใน Array 2 มิติ ต้องใช้ this.field[แถว][คอลัมน์] ซึ่งก็คือ this.field[this.locationY][this.locationX]
  moveRight() {
    this.locationX += 1;
    //this.field[this.locationY][this.locationX] = pathCharacter;
  }
  moveLeft() {
    this.locationX -= 1;
  }
  moveDown() {
    this.locationY += 1; //ขยับลงข้างล่าง — ใน Array แถวที่เพิ่มขึ้นคือการลงล่าง
  }
  moveUp() {
    this.locationY -= 1;
  }

    static generateField(height, width, percentage = 0.2) {
    // 1. สร้างแผนที่ว่างที่มีแต่ '░'
    const field = new Array(height).fill(0).map(() => new Array(width).fill(fieldCharacter));

    // 2. วนลูปสุ่มใส่หลุม 'O' ตาม percentage
    for (let y = 0; y < height; y++)  { //แถว
      for (let x = 0; x < width; x++) { //หลัก
        const prob = Math.random(); //สุ่มสลากได้ตัวเลขตั้งแต่ 0.0 ถึง 0.999...
        if (prob < percentage) { //ถ้าสุ่มได้เลข น้อยกว่า 0.2(percentage) จะถูกขุดเป็นหลุม
          field[y][x] = hole;
        }
      }
    }

    // 3. สุ่มจุดเกิดของผู้เล่น (actor)
    const startX = Math.floor(Math.random() * width);
    const startY = Math.floor(Math.random() * height);
    field[startY][startX] = pathCharacter;

    // 4. สุ่มตำแหน่งหมวก '^' โดยต้องไม่ทับจุดเกิดผู้เล่น (startX, startY)
    let hatX = Math.floor(Math.random() * width); //ความกว้าง ในแกนX
    let hatY = Math.floor(Math.random() * height); //ความสูง ในแกนY

    while (hatX === startX && hatY === startY) {
      hatX = Math.floor(Math.random() * width);
      hatY = Math.floor(Math.random() * height);
    }
    field[hatY][hatX] = hat;

    return { field, startX, startY };
  }
  // ตรวจว่าออกนอกขอบแผนที่หรือไม่
  isOutOfBounds() {
    return (
      this.locationY < 0 ||
      this.locationY >= this.field.length ||
      this.locationX < 0 ||
      this.locationX >= this.field[0].length
    );
  }

  // ตรวจว่าตกหลุมหรือไม่
  isHole() {
    return this.field[this.locationY][this.locationX] === hole;
  }

  // ตรวจว่าเจอหมวกหรือไม่
  isHat() {
    return this.field[this.locationY][this.locationX] === hat;
  }

  // วนลูปเล่นเกม
  play() {
    let playing = true;
    while (playing) {
      this.print();
      const direction = prompt('Which way? (u = Up, d = Down, l = Left, r = Right): ').toLowerCase();

      if (direction === 'r') this.moveRight();
      else if (direction === 'l') this.moveLeft();
      else if (direction === 'd') this.moveDown();
      else if (direction === 'u') this.moveUp();
      else {
        console.log('Enter u, d, l, or r.');
        continue;
      }

      if (this.isOutOfBounds()) {
        console.log('🚫 You went out of bounds! Game over.');
        playing = false;
      } else if (this.isHole()) {
        console.log('💀 You fell into a hole! Game over.');
        playing = false;
      } else if (this.isHat()) {
        console.log('🎉 You found the hat! You win!');
        playing = false;
      } else {
        this.field[this.locationY][this.locationX] = pathCharacter;
      }
    }
  }
} // <--- ปิด Class Field ตรงนี้
// ---- ส่วนสั่งรันเกม (อยู่นอก Class) ----
const setup = Field.generateField(5, 5, 0.2);
const myGame = new Field(setup.field, setup.startX, setup.startY);

myGame.play();