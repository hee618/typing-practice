"use strict";

const LETTERS_LOWER = "abcdefghijklmnopqrstuvwxyz";
const LETTERS_UPPER = LETTERS_LOWER.toUpperCase();
const DIGITS = "0123456789";
const PUNCTUATION = "`~!@#$%^&*()_+-=[]\\{}|;':\",./<>?";
const ENGLISH_SENTENCES = [
  { sentence: "I wake up at seven every morning.", translation: "我每天早上七点起床。" },
  { sentence: "I drink a glass of water after I wake up.", translation: "我起床后会喝一杯水。" },
  { sentence: "She makes coffee for her husband.", translation: "她为丈夫煮咖啡。" },
  { sentence: "We have breakfast together at home.", translation: "我们在家一起吃早餐。" },
  { sentence: "He usually takes the bus to work.", translation: "他通常乘公共汽车去上班。" },
  { sentence: "The bus stop is across the street.", translation: "公共汽车站在街对面。" },
  { sentence: "I walk to the station with my friend.", translation: "我和朋友一起走去车站。" },
  { sentence: "The train arrives in ten minutes.", translation: "火车十分钟后到站。" },
  { sentence: "Please open the window for some fresh air.", translation: "请打开窗户透透新鲜空气。" },
  { sentence: "It is cold outside, so take your coat.", translation: "外面很冷，所以带上你的外套。" },
  { sentence: "The weather is beautiful today.", translation: "今天天气很好。" },
  { sentence: "Would you like some tea or coffee?", translation: "你想喝茶还是咖啡？" },
  { sentence: "I would like a cup of tea, please.", translation: "请给我一杯茶。" },
  { sentence: "This bread is fresh and tastes delicious.", translation: "这面包很新鲜，味道很好。" },
  { sentence: "We are having lunch at a small restaurant.", translation: "我们正在一家小餐馆吃午饭。" },
  { sentence: "Could I see the menu, please?", translation: "请问可以看一下菜单吗？" },
  { sentence: "The soup is hot, so be careful.", translation: "汤很烫，请小心。" },
  { sentence: "I would like to pay by card.", translation: "我想用银行卡付款。" },
  { sentence: "How much does this shirt cost?", translation: "这件衬衫多少钱？" },
  { sentence: "The shop closes at nine tonight.", translation: "这家商店今晚九点关门。" },
  { sentence: "I need to buy some fruit after work.", translation: "下班后我需要买些水果。" },
  { sentence: "These apples are sweet and fresh.", translation: "这些苹果又甜又新鲜。" },
  { sentence: "My family lives in a quiet neighborhood.", translation: "我家住在一个安静的社区。" },
  { sentence: "Their house has a small garden.", translation: "他们的房子有一个小花园。" },
  { sentence: "Please leave your shoes by the door.", translation: "请把鞋放在门边。" },
  { sentence: "My room is clean and comfortable.", translation: "我的房间干净又舒适。" },
  { sentence: "I have a meeting at ten this morning.", translation: "我今天上午十点有个会议。" },
  { sentence: "Could you help me with this bag?", translation: "你能帮我拿一下这个包吗？" },
  { sentence: "Of course, I can help you.", translation: "当然，我可以帮你。" },
  { sentence: "Please call me when you get home.", translation: "你到家后请给我打电话。" },
  { sentence: "I am looking for the nearest pharmacy.", translation: "我正在找最近的药店。" },
  { sentence: "Is there a bank near this station?", translation: "这座车站附近有银行吗？" },
  { sentence: "Go straight and turn left at the corner.", translation: "一直往前走，在拐角处左转。" },
  { sentence: "Excuse me, where is the bus station?", translation: "打扰一下，汽车站在哪里？" },
  { sentence: "I am happy to see you again.", translation: "很高兴再次见到你。" },
  { sentence: "She feels tired after a long day.", translation: "忙了一整天后，她觉得很累。" },
  { sentence: "We are hungry, so let's make dinner.", translation: "我们饿了，来做晚饭吧。" },
  { sentence: "He is learning English every day.", translation: "他每天都在学英语。" },
  { sentence: "Practice a little, and you will improve.", translation: "每天练习一点，你就会进步。" },
  { sentence: "What time would you like to meet?", translation: "你想几点见面？" },
  { sentence: "Let's meet in front of the library.", translation: "我们在图书馆门前见吧。" },
  { sentence: "I will visit my parents tomorrow.", translation: "我明天会去看望父母。" },
  { sentence: "They are watching a movie at home.", translation: "他们正在家里看电影。" },
  { sentence: "Please turn off the lights before bed.", translation: "睡觉前请关灯。" },
  { sentence: "I usually read a book before I sleep.", translation: "我通常睡前会读一本书。" },
  { sentence: "The children are playing in the park.", translation: "孩子们正在公园里玩。" },
  { sentence: "Can I sit here for a moment?", translation: "我可以在这里坐一会儿吗？" },
  { sentence: "That sounds like a good idea.", translation: "听起来是个好主意。" },
  { sentence: "Thank you for your kindness.", translation: "谢谢你的好意。" },
  { sentence: "Have a nice day, and see you soon.", translation: "祝你今天愉快，回头见。" },
];

class TypingPractice {
  constructor(root) {
    this.dom = {
      root: root,
      modeButton: root.querySelector(".mode-toggle"),
      modeLabel: root.querySelector(".mode-label"),
      translation: root.querySelector(".translation"),
      given: root.querySelector(".given"),
      typed: root.querySelector(".typed"),
      input: root.querySelector("input"),
      count: root.querySelector(".count"),
      weights: root.querySelector(".weights"),
    };

    this.bufferSize = 35;
    this.focused = false;
    this.maxWordLength = 9;
    this.mode =
      getLocal("practiceMode") === "english" ? "english" : "programmer";
    this.totalCharsTyped = getLocal("totalCharsTyped") || 0;

    this._initWeights();
    this._initEvents();
    this._initBuffers();
    this._initLines();
    this.render();
  }

  _initWeights() {
    const keys = ["lettersLower", "lettersUpper", "digits", "punctuation"];
    this.weights = keys.reduce((obj, k) => {
      const v = getLocal(k);
      return { ...obj, [k]: typeof v === "undefined" ? 1 : v };
    }, {});
  }

  _saveWeights() {
    Object.getOwnPropertyNames(this.weights).forEach((k) =>
      setLocal(k, this.weights[k])
    );
  }

  _initEvents() {
    this.dom.modeButton.addEventListener("click", () => {
      this.mode = this.mode === "programmer" ? "english" : "programmer";
      setLocal("practiceMode", this.mode);
      this._initBuffers();
      this.focus();
    });

    this.dom.input.addEventListener("focus", () => {
      this.focused = true;
      this.render();
    });

    this.dom.input.addEventListener("blur", () => {
      this.focused = false;
      this.render();
    });

    this._charsetRegExp = new RegExp(
      `^[a-zA-Z0-9 ${escapeSpecialRegExpChars(PUNCTUATION)}]\$`
    );

    this.dom.input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        this.backup();
      } else if (!e.ctrlKey && e.key.match(this._charsetRegExp)) {
        this.advance(e.key);
      } else {
        return;
      }
      e.preventDefault();
    });

    this.dom.weights.querySelectorAll(":scope > div").forEach((div) => {
      const getWeightKey = (child) => {
        let elem = child;
        while (elem.parentNode.className !== "weights") {
          elem = elem.parentNode;
        }
        const key = elem.className;
        if (!Object.getOwnPropertyNames(this.weights).includes(key)) {
          throw Error(`Unknown user setting '${key}'.`);
        }
        return key;
      };

      div.addEventListener("wheel", (e) => {
        const key = getWeightKey(e.target);
        const v = this.weights[key] - Math.sign(e.deltaY);
        if (v >= 0 && v <= 99) {
          this.weights[key] = v;
          this._saveWeights();
          this._initBuffers();
          this.render();
        }
        e.preventDefault();
      });

      div.querySelector("button.incr").addEventListener("click", (e) => {
        const key = getWeightKey(e.target);
        const v = this.weights[key] + 1;
        if (v <= 99) {
          this.weights[key] = v;
          this._saveWeights();
          this._initBuffers();
          this.render();
        }
      });

      div.querySelector("button.decr").addEventListener("click", (e) => {
        const key = getWeightKey(e.target);
        const v = this.weights[key] - 1;
        if (v >= 0) {
          this.weights[key] = v;
          this._saveWeights();
          this._initBuffers();
          this.render();
        }
      });
    });
  }

  _initBuffers() {
    if (this.mode === "english") {
      this.targetSentences = [];
      while (
        this.targetSentences
          .map(({ sentence }) => sentence)
          .join(" ").length <
        this.bufferSize * 5
      ) {
        this.targetSentences.push(randomChoice(ENGLISH_SENTENCES));
      }
      this.given = this.targetSentences
        .map(({ sentence }) => sentence)
        .join(" ");
      this.typed = "";
      return;
    }

    const words = [];
    while (words.join(" ").length < this.bufferSize * 5) {
      words.push(this._makeRandomWord());
    }
    this.given = words.join(" ");
    this.typed = "";
  }

  _initLines() {
    const svg = this.dom.weights.querySelector(".lines");
    const x1 = Math.round(svg.clientWidth / 2) - 0.5;
    const y1 = -0.5;
    const bg = "#fed";
    const stroke = "#dfcfbf";
    const strokeWidth = 2;

    const makePath = (x1, y1, x2, y2) => {
      const radius = 12;
      const path = makeConnectingPath(x1, y1, x2, y2, radius);
      path.setAttributeNS(null, "stroke", stroke);
      path.setAttributeNS(null, "stroke-width", strokeWidth * 0.75);
      path.setAttributeNS(null, "fill", "none");
      return path;
    };

    const makePoint = (x, y) => {
      const radius = 3;
      const circle = makeSvgElement("circle");
      circle.setAttributeNS(null, "cx", x);
      circle.setAttributeNS(null, "cy", y);
      circle.setAttributeNS(null, "stroke", stroke);
      circle.setAttributeNS(null, "stroke-width", strokeWidth);
      circle.setAttributeNS(null, "fill", bg);
      circle.setAttributeNS(null, "r", radius);
      return circle;
    };

    this.dom.weights.querySelectorAll(":scope > div").forEach((d) => {
      const x2 =
        Math.round(d.offsetLeft + d.clientWidth / 2 + strokeWidth / 2) + 0.5;
      const y2 = Math.round(d.offsetTop) + 0.5;
      svg.append(makePath(x1, y1, x2, y2), makePoint(x2, y2));
    });

    svg.append(makePoint(x1, y1));
  }

  _makeCharset() {
    const s = this.weights;
    return (
      LETTERS_LOWER.repeat(s.lettersLower) +
      LETTERS_UPPER.repeat(s.lettersUpper) +
      DIGITS.repeat(s.digits) +
      PUNCTUATION.repeat(s.punctuation)
    );
  }

  _makeRandomWord() {
    const length = Math.floor(Math.random() * this.maxWordLength + 1);
    const charset = this._makeCharset();
    return [...new Array(length)].map(() => randomChoice(charset)).join("");
  }

  _resetCells() {
    const bs = this.bufferSize;

    const reset = (parent) => {
      const cells = parent.querySelectorAll("div");
      if (cells.length !== bs) {
        // Clear the parent and create new cells.
        cells.forEach((c) => c.remove());
        parent.append(
          ...[...new Array(bs)].map(() => document.createElement("div"))
        );
      } else {
        // Reset existing cells.
        cells.forEach((c) => {
          c.className = "";
          c.innerHTML = "";
        });
      }
    };

    reset(this.dom.given);
    reset(this.dom.typed);
  }

  get totalCharsTyped() {
    return this._totalCharsTyped || 0;
  }

  set totalCharsTyped(v) {
    this._totalCharsTyped = v;
    setLocal("totalCharsTyped", v);
  }

  _renderPractice() {
    this._resetCells();

    const bs = this.bufferSize;
    const mid = Math.floor(bs / 2);
    const d = this.typed.length - mid;
    const given = d < 0 ? this.given.slice(0, bs) : this.given.slice(d, d + bs);
    const typed = d < 0 ? this.typed : this.typed.slice(d);

    let cellsGiven = this.dom.given.querySelectorAll("div");
    let cellsTyped = this.dom.typed.querySelectorAll("div");

    // Fill the cells.
    [...given].forEach((c, i) => (cellsGiven[i].innerHTML = c));
    [...typed].forEach((c, i) => (cellsTyped[i].innerHTML = c));

    // Highlight the current top-row cell.
    cellsGiven[typed.length].classList.add("hl");

    // Highlight and animate the current bottom-row cell.
    if (this.focused) {
      // Trick the browser into restarting the animation.
      cellsTyped[typed.length].replaceWith(document.createElement("div"));
      cellsTyped = this.dom.typed.querySelectorAll("div");
      cellsTyped[typed.length].classList.add("hl", "animated");
    }

    // Highlight errors.
    [...typed].forEach((c, i) => {
      if (given[i] !== c) {
        cellsGiven[i].classList.add("err");
        cellsTyped[i].classList.add("err");
      }
    });

    this.dom.count.innerHTML = this.totalCharsTyped;

    const isEnglish = this.mode === "english";
    this.dom.root.classList.toggle("english-mode", isEnglish);
    this.dom.modeLabel.textContent = isEnglish
      ? "English sentences"
      : "Programmer practice";
    this.dom.modeButton.textContent = isEnglish
      ? "Switch to programmer practice"
      : "练习英语句子";
    if (isEnglish) {
      const currentPosition = this.typed.length;
      let sentenceIndex = 0;
      let sentenceStart = 0;
      while (
        sentenceIndex < this.targetSentences.length - 1 &&
        currentPosition >
          sentenceStart + this.targetSentences[sentenceIndex].sentence.length
      ) {
        sentenceStart += this.targetSentences[sentenceIndex].sentence.length + 1;
        sentenceIndex++;
      }
      const currentSentence = this.targetSentences[sentenceIndex];
      this.dom.translation.textContent = currentSentence
        ? currentSentence.translation
        : "";
    } else {
      this.dom.translation.textContent = "";
    }
  }

  _renderWeights() {
    Object.getOwnPropertyNames(this.weights).forEach((k) => {
      const elem = this.dom.weights.querySelector(`.${k} .weight span`);
      elem.innerHTML = this.weights[k];
    });
  }

  render() {
    this._renderPractice();
    this._renderWeights();
  }

  advance(char) {
    this.typed += char;
    this.totalCharsTyped++;
    const bs = this.bufferSize;
    if (this.given.length < this.typed.length + Math.floor(bs / 2)) {
      if (this.mode === "english") {
        const nextSentence = randomChoice(ENGLISH_SENTENCES);
        this.targetSentences.push(nextSentence);
        this.given += " " + nextSentence.sentence;
      } else {
        this.given += " " + this._makeRandomWord();
      }
    }
    this.render();
  }

  backup() {
    if (this.typed.length > 0) {
      this.typed = this.typed.slice(0, -1);
      this.totalCharsTyped--;
      this.render();
    }
  }

  focus() {
    this.dom.input.focus();
    this.focused = true;
    this.render();
  }

  blur() {
    this.dom.input.blur();
    this.focused = false;
    this.render();
  }
}

class Metronome {
  constructor(root) {
    this.dom = {
      root: root,
      text: root.querySelector("span"),
      btnToggle: root.querySelector(".toggle"),
      btnFaster: root.querySelector(".faster"),
      btnSlower: root.querySelector(".slower"),
    };

    const bpm = getLocal("metronomeBPM");
    this.bpm = typeof bpm === "undefined" ? 90 : bpm;
    this._intervalID = null;
    this._initEvents();
    this.render();
  }

  _initEvents() {
    this.dom.root.addEventListener("wheel", (e) => {
      if (this.ticking) {
        this.bpm -= Math.sign(e.deltaY) * 5;
        e.preventDefault();
      }
    });
    this.dom.btnToggle.addEventListener("click", () => this.toggle());
    this.dom.btnFaster.addEventListener("click", () => (this.bpm += 5));
    this.dom.btnSlower.addEventListener("click", () => (this.bpm -= 5));
  }

  get bpm() {
    return this._bpm;
  }

  set bpm(value) {
    const v = parseInt(value);
    if (v >= 15 && v <= 600) {
      this._bpm = v;
      this.render();
      setLocal("metronomeBPM", v);
    }
  }

  _scheduleTick(time) {
    const osc = this._ac.createOscillator();
    const envelope = this._ac.createGain();

    osc.frequency.value = 800;
    envelope.gain.value = 1;
    envelope.gain.exponentialRampToValueAtTime(1, time + 0.001);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.02);
    osc.connect(envelope);
    envelope.connect(this._ac.destination);

    osc.start(time);
    osc.stop(time + 0.03);
  }

  get ticking() {
    return this._intervalID !== null;
  }

  start() {
    if (this.ticking) {
      throw Error("Metronome is already running");
    }
    this._ac = new (window.AudioContext || window.webkitAudioContext)();
    this._nextTickTime = this._ac.currentTime + 60 / this.bpm;
    this._intervalID = setInterval(() => {
      while (this._nextTickTime < this._ac.currentTime + 0.1) {
        this._scheduleTick(this._nextTickTime);
        this._nextTickTime += 60 / this.bpm;
      }
    }, 25);
    this.render();
  }

  stop() {
    if (this.ticking) {
      clearInterval(this._intervalID);
      this._ac = null;
      this._nextTickTime = 0;
      this._intervalID = null;
    }
    this.render();
  }

  toggle() {
    return this.ticking ? this.stop() : this.start();
  }

  render() {
    this.dom.root.className = this.ticking ? "on" : "off";
    this.dom.text.innerHTML = this.ticking ? `${this.bpm} BPM` : "metronome";
  }
}

//
// BEGIN utils
//

function randomChoice(collection) {
  const n = Math.floor(Math.random() * collection.length);
  return collection[n];
}

function setLocal(key, value) {
  return window.localStorage.setItem(key, JSON.stringify(value));
}

function getLocal(key) {
  const item = window.localStorage.getItem(key);
  return item === null ? undefined : JSON.parse(item);
}

function escapeSpecialRegExpChars(str) {
  return str.replace(/[-[\]{}()*+!<=:?.\/\\^$|#\s,]/g, "\\$&");
}

function makeSvgElement(tagName) {
  return document.createElementNS("http://www.w3.org/2000/svg", tagName);
}

function makeConnectingPath(x1, y1, x2, y2, radius = 25) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const my = Math.round(dy / 2) + 0.5;
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);
  const maxRadius = Math.min(Math.abs(dx / 2), Math.abs(dy / 2));
  const r = radius > maxRadius ? maxRadius : radius;
  const b = 0.667;

  const cmds = [
    `M ${x1} ${y1}`,
    `v ${my - sy * r}`,
    `c 0 ${sy * r * b}, ${sx * r * (1 - b)} ${sy * r}, ${sx * r} ${sy * r}`,
    `h ${dx - sx * r * 2}`,
    `c ${sx * r * b} 0, ${sx * r} ${sy * r * (1 - b)}, ${sx * r} ${sy * r}`,
    `v ${my - sy * r}`,
  ];

  const path = makeSvgElement("path");
  path.setAttributeNS(null, "d", cmds.join(" "));
  return path;
}

//
// END utils
//

const metronome = new Metronome(document.getElementById("metronome"));
const practice = new TypingPractice(document.getElementById("practice"));

practice.focus();
