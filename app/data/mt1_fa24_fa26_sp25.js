// Midterm 1 data-bank additions for CS 61A.
// Source: official Fall 2024, Fall 2025, Spring 2025, and Fall 2026 exam and solution PDFs
// in mt1/exams and mt1/solutions, transcribed for the prototype with course staff permission.
(function () {
  const B = window.CS61A_BANK;
  const code = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

  const EXAMS = {
    fa24m1: { id: 'fa24m1', label: 'Fall 2024 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    fa25m1: { id: 'fa25m1', label: 'Fall 2025 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    fa26m1: { id: 'fa26m1', label: 'Fall 2026 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    sp25m1: { id: 'sp25m1', label: 'Spring 2025 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
  };
  Object.assign(B.EXAMS, EXAMS);

  function add(x) {
    Object.assign(B.PROBLEMS, x.problems);
    B.QUESTIONS.push(...x.questions);
    Object.assign(B.ANSWER_KEY, x.answers);
  }

  // ───────────────────────────── Fall 2024 Midterm 1 ─────────────────────────────
  add({
    exam: null,
    problems: {
      'fa24m1-1': { exam: 'fa24m1', number: '1', title: 'What Would Python Display?', points: 8,
        intro: 'Answer the following questions about the output printed by this code.',
        code: code(`
def mad(max):
    g = lambda: (print(1) or 2) or (print(3) or 4)
    print(max(5, 6))
    return g
print(mad(print)(), 7, print(8))
`) },
      'fa24m1-2': { exam: 'fa24m1', number: '2', title: 'Which One', points: 8,
        intro: 'Complete the environment diagram below and then answer the questions that follow. One question is associated with each labeled blank. Blanks with no labels are not scored.',
        code: code(`
x, y, z = 1, 2, 3

def switch(x):
    y = 4
    if x == y:
        def which(one):
            return x + one
    else:
        def which(one):
            return x - one
    x = which(x)
    which(x)

def which(one):
    return x * one

switch(x + 1)
x = 5
which(z)
`),
        lineNumbers: true,
        illustration: { src: 'assets/fa24m1-q2-04.png', width: 1020, height: 1320, alt: 'Fall 2024 Midterm 1, Question 2: code and blank environment diagram, including blanks (a), (b), (c), (d), (e), (f), (g), and (h).' } },
      'fa24m1-3': { exam: 'fa24m1', number: '3', title: 'Final Digit', points: 6,
        intro: 'Implement `final_digit`, which takes a non-negative integer `n`. As long as `n` has more than one digit, replace `n` with the sum of its digits. Repeat until `n` is a single digit.',
        code: code(`
def final_digit(n):
    """Sum the digits of n repeatedly to reach one digit."""
    while n >= 10:
        s = ⟦a⟧
        while n:
            n, s = n // 10, ⟦c⟧
        ⟦d⟧
    return n
`) },
      'fa24m1-4': { exam: 'fa24m1', number: '4', title: 'Close Enough', points: 8,
        intro: 'Implement `close`, which takes two non-negative integers `m` and `n`. It returns whether `m` can be changed into `n` by inserting, removing, or changing one digit. Equal numbers are not close.',
        code: code(`
def close(m, n):
    if m < n:
        m, n = n, m
    while m or n:
        if ⟦a⟧:
            m, n = ⟦b⟧
        else:
            return ⟦c⟧ or ⟦d⟧
    return ⟦e⟧
`) },
      'fa24m1-5a': { exam: 'fa24m1', number: '5(a)', title: 'Shifty — shift', points: 4,
        intro: 'Implement `shift`, which takes a number `k` and a one-argument function `f`. It returns a one-argument function `g` such that `g(x)` is `f(x + k)`.',
        code: code(`
def shift(k, f):
    """Return a function of x that returns f(x+k)."""
    return ⟦a⟧

def compose(f, g):
    """Return a function that takes x and calls f on g of x."""
    return lambda x: f(g(x))
`) },
      'fa24m1-5b': { exam: 'fa24m1', number: '5(b)', title: 'Shifty — sum_range', points: 6,
        intro: 'Implement `sum_range(p, q, term)`, which sums `term(p)` through `term(q)`. You may call `shift`, `summation`, and `compose`.',
        code: code(`
def summation(n, term):
    total, k = 0, 1
    while k <= n:
        total, k = total + term(k), k + 1
    return total

def sum_range(p, q, term):
    assert p <= q
    return ⟦a⟧(⟦b⟧, ⟦c⟧)
`) },
      'fa24m1-5c': { exam: 'fa24m1', number: '5(c)', title: 'Shifty — unshift', points: 0,
        intro: 'The A+ part. `shifter(k)` is a curried version of `shift`. Implement `unshift`, assuming `shifted` is the result of `shifter(k)` for some `k`. The answer must be a call to `shift`.',
        code: code(`
def shifter(k):
    def shifted(f):
        return shift(k, f)
    return shifted

def unshift(shifted):
    """Assume shifted is shifter(k)."""
    return lambda g: ⟦a⟧
`) },
    },
    questions: [
      { id:'fa24m1-1a', problem:'fa24m1-1', label:'(a)', points:2, topics:['hof','env'], difficulty:'medium', type:'single_choice', prompt:'What is the last line printed?', choices:['1 7 8','2 7 8','2 7 None','4 7 8','4 7 None','None 7 8','None 7 None'] },
      { id:'fa24m1-1b', problem:'fa24m1-1', label:'(b)', points:4, topics:['fundamentals','hof'], difficulty:'hard', type:'multi_select', mono:true, prompt:'Which whole lines appear somewhere in the printed output?', choices:['1','1 2','1 2 3','1 2 3 4','2 3','2 5','5 6','2 6','2 7','8','None','None None','True'] },
      { id:'fa24m1-1c', problem:'fa24m1-1', label:'(c)', points:2, topics:['env','hof'], difficulty:'medium', type:'single_choice', mono:true, prompt:'What order do 1, 6, and 8 appear in the printed output (first occurrence only)?', choices:['1 6 8','1 8 6','6 1 8','6 8 1','8 1 6','8 6 1'] },
      { id:'fa24m1-2a', problem:'fa24m1-2', label:'(a)', points:1, topics:['env','hof'], difficulty:'easy', blank:'a', type:'single_choice', prompt:'Fill in blank (a).', choices:['0','1','2','3','4'] },
      { id:'fa24m1-2b', problem:'fa24m1-2', label:'(b)', points:1, topics:['env','hof'], difficulty:'medium', blank:'b', type:'single_choice', prompt:'Fill in blank (b).', choices:['func which(one) [parent=f1]','func which(one) [parent=Global]','func which(one) [parent=switch]'] },
      { id:'fa24m1-2c', problem:'fa24m1-2', label:'(c)', points:1, topics:['env'], difficulty:'medium', blank:'c', type:'short_answer', prompt:'Fill in blank (c).' },
      { id:'fa24m1-2d', problem:'fa24m1-2', label:'(d)', points:1, topics:['env'], difficulty:'easy', blank:'d', type:'single_choice', prompt:'Fill in blank (d).', choices:['0','1','2','3','4'] },
      { id:'fa24m1-2e', problem:'fa24m1-2', label:'(e)', points:1, topics:['env'], difficulty:'medium', blank:'e', type:'short_answer', prompt:'Fill in blank (e).' },
      { id:'fa24m1-2f', problem:'fa24m1-2', label:'(f)', points:1, topics:['env'], difficulty:'easy', blank:'f', type:'single_choice', prompt:'Fill in blank (f).', choices:['Global','f1','f2','f3','f4'] },
      { id:'fa24m1-2g', problem:'fa24m1-2', label:'(g)', points:1, topics:['env'], difficulty:'easy', blank:'g', type:'single_choice', prompt:'Fill in blank (g).', choices:['1','2','3','4','5'] },
      { id:'fa24m1-2h', problem:'fa24m1-2', label:'(h)', points:1, topics:['env'], difficulty:'medium', blank:'h', type:'short_answer', prompt:'Fill in blank (h).' },
      { id:'fa24m1-3a', problem:'fa24m1-3', label:'(a)', points:1, topics:['fundamentals'], difficulty:'easy', blank:'a', type:'single_choice', mono:true, prompt:'Fill in blank (a).', choices:['0','n','n % 10'] },
      { id:'fa24m1-3b', problem:'fa24m1-3', label:'(b)', points:1, topics:['fundamentals'], difficulty:'easy', blank:'b', type:'single_choice', mono:true, prompt:'Fill in blank (b).', choices:['if s','if n','while s','while n'] },
      { id:'fa24m1-3c', problem:'fa24m1-3', label:'(c)', points:2, topics:['fundamentals'], difficulty:'medium', blank:'c', type:'single_choice', mono:true, prompt:'Fill in blank (c).', choices:['n','s // 10','n % 10','s + n % 10','10 * s + n % 10'] },
      { id:'fa24m1-3d', problem:'fa24m1-3', label:'(d)', points:2, topics:['fundamentals'], difficulty:'easy', blank:'d', type:'code', prompt:'Fill in blank (d).' },
      { id:'fa24m1-4a', problem:'fa24m1-4', label:'(a)', points:1, topics:['fundamentals'], difficulty:'easy', blank:'a', type:'single_choice', mono:true, prompt:'Fill in blank (a).', choices:['m == n','m // 10 == n // 10','m // 10 == n','m == n // 10','m % 10 == n % 10'] },
      { id:'fa24m1-4b', problem:'fa24m1-4', label:'(b)', points:2, topics:['fundamentals'], difficulty:'medium', blank:'b', type:'single_choice', mono:true, prompt:'Fill in blank (b).', choices:['n, m','m // 10, n // 10','m // 10, n','m, n // 10','m % 10, n % 10'] },
      { id:'fa24m1-4c', problem:'fa24m1-4', label:'(c)', points:2, topics:['fundamentals'], difficulty:'medium', blank:'c', type:'single_choice', mono:true, prompt:'Fill in blank (c).', choices:['m == n','m - n < 10','n == 0','m // 10 == n // 10','m % 10 == n % 10','m % 100 == n % 100'] },
      { id:'fa24m1-4d', problem:'fa24m1-4', label:'(d)', points:2, topics:['fundamentals'], difficulty:'medium', blank:'d', type:'single_choice', mono:true, prompt:'Fill in blank (d).', choices:['m // 10 == n','m // 10 - n < 10','n == 0','m // 10 == 0','m // 100 == n // 10','(m // 10) % 10 == n % 10'] },
      { id:'fa24m1-4e', problem:'fa24m1-4', label:'(e)', points:1, topics:['fundamentals'], difficulty:'easy', blank:'e', type:'single_choice', mono:true, prompt:'Fill in blank (e).', choices:['m == n','m == 0','n == 0','True','False'] },
      { id:'fa24m1-5a', problem:'fa24m1-5a', label:'i.', points:2, topics:['hof'], difficulty:'easy', blank:'a', type:'single_choice', mono:true, prompt:'Fill in blank (a).', choices:['f(x) + k','f(x + k)','f(lambda x: x + k)','f(lambda x: x) + k','lambda x: f(x) + k','lambda x: f(x + k)','(lambda x: f(x))(x + k)','g(x) + k','g(x + k)','g(lambda x: x + k)','g(lambda x: x) + k','lambda x: g(x) + k','lambda x: g(x + k)','(lambda x: g(x))(x + k)'] },
      { id:'fa24m1-5a-alt', problem:'fa24m1-5a', label:'ii.', points:2, topics:['hof'], difficulty:'medium', blank:'a', type:'code', prompt:'Provide an alternate solution for blank (a) using `compose`; do not call `f` directly.' },
      { id:'fa24m1-5b-a', problem:'fa24m1-5b', label:'i.', points:1, topics:['hof'], difficulty:'easy', blank:'a', type:'single_choice', mono:true, prompt:'Fill in blank (a).', choices:['summation','shift','compose','term'] },
      { id:'fa24m1-5b-b', problem:'fa24m1-5b', label:'ii.', points:2, topics:['hof','fundamentals'], difficulty:'medium', blank:'b', type:'single_choice', mono:true, prompt:'Fill in blank (b).', choices:['p - q - 1','p - q','p - q + 1','q - p - 1','q - p','q - p + 1'] },
      { id:'fa24m1-5b-c', problem:'fa24m1-5b', label:'iii.', points:3, topics:['hof'], difficulty:'medium', blank:'c', type:'code', prompt:'Fill in blank (c).' },
      { id:'fa24m1-5c-a', problem:'fa24m1-5c', label:'A+', points:0, topics:['hof'], difficulty:'hard', blank:'a', type:'code', prompt:'Fill in blank (a) with a single call to `shift`.' },
    ],
    answers: {
      'fa24m1-1a':{correct:2}, 'fa24m1-1b':{correct:[0,6,9,10]}, 'fa24m1-1c':{correct:2},
      'fa24m1-2a':{correct:4}, 'fa24m1-2b':{correct:1}, 'fa24m1-2c':{accepted:['None']}, 'fa24m1-2d':{correct:4},
      'fa24m1-2e':{accepted:['8']}, 'fa24m1-2f':{correct:0}, 'fa24m1-2g':{correct:2}, 'fa24m1-2h':{accepted:['15']},
      'fa24m1-3a':{correct:0}, 'fa24m1-3b':{correct:3}, 'fa24m1-3c':{correct:3}, 'fa24m1-3d':{accepted:['n = s']},
      'fa24m1-4a':{correct:4}, 'fa24m1-4b':{correct:1}, 'fa24m1-4c':{correct:3}, 'fa24m1-4d':{correct:0}, 'fa24m1-4e':{correct:4},
      'fa24m1-5a':{correct:5}, 'fa24m1-5a-alt':{accepted:['compose(f, lambda x: x + k)','compose(f, lambda x: k + x)']},
      'fa24m1-5b-a':{correct:0}, 'fa24m1-5b-b':{correct:5}, 'fa24m1-5b-c':{accepted:['shift(p - 1, term)','shift(p-1, term)']},
      'fa24m1-5c-a':{accepted:['shift(-shifted(lambda x: x)(0), g)','shifter(-shifted(lambda x: x)(0))(g)']},
    },
  });

  // ───────────────────────────── Fall 2025 Midterm 1 ─────────────────────────────
  add({
    problems: {
      'fa25m1-1': { exam:'fa25m1', number:'1', title:'What Would Python Do(ot)?', points:6,
        intro:'Assume the code below has been executed, and no errors occurred.',
        code:code(`
about = 6 - 7
about, face = 6, about * 7
def make_something(f):
    if f(about):
        f = lambda k: about
    def something(about):
        return print(f(about) or print(about))
    return something
f = lambda x: 10 * x
`) },
      'fa25m1-2': { exam:'fa25m1', number:'2', title:'Silksong', points:5,
        intro:'Complete the environment diagram below to answer the questions about calls to `print`. Only the questions are scored. Each call to `print` is evaluated once and no errors occur.',
        code: code(`
def use(silk):
    a = 2
    print(lace(silk), a)       # (a)

def lace(pin):
    a = print(pin())           # (b)
    return a

a = 1
thread = lambda x: a + x
a = 3
needle = lambda: thread(a * 10)

use(needle)
print(a)                       # (c)
`),
        lineNumbers: true,
        illustration: { src: 'assets/fa25m1-q2-04.png', width: 1020, height: 1320, alt: 'Fall 2025 Midterm 1, Question 2: Silksong code and blank environment diagram.' } },
      'fa25m1-3': { exam:'fa25m1', number:'3', title:'Saja Boys', points:8,
        intro:'A positive integer is patterned if every odd digit has a larger even digit somewhere before it.',
        code:code(`
def patterned(n):
    """Return whether every odd digit has a larger even digit somewhere before it."""
    odd = 0
    while n:
        n, last = n // 10, n % 10
        if last % 2 == 1:
            ⟦a⟧
        elif ⟦b⟧:
            ⟦c⟧
    return ⟦d⟧
`) },
      'fa25m1-4a': { exam:'fa25m1', number:'4(a)', title:'We’re Going Up — sum_sequence', points:6,
        intro:'Implement `sum_sequence`, which sums the terms of a finite up-sequence encoded by a next function `f`.',
        code:code(`
def sum_sequence(f):
    t = ⟦a⟧
    total = 0
    while t:
        t, total = ⟦b⟧, ⟦c⟧
    return total
`) },
      'fa25m1-4b': { exam:'fa25m1', number:'4(b)', title:'We’re Going Up — cap', points:6,
        intro:'Implement `cap`, which returns a next function for the finite up-sequence containing terms of `f` that are at most `n`.',
        code:code(`
def cap(f, n):
    def capped(t):
        if ⟦d⟧:
            ⟦e⟧
        else:
            return ⟦f⟧
    return capped
`) },
      'fa25m1-4c': { exam:'fa25m1', number:'4(c)', title:'We’re Going Up — reverse', points:4,
        intro:'Implement `reverse(f)`, which returns the previous function for the finite up-sequence encoded by `f`. You may call `max_term`.',
        code:code(`
def reverse(f):
    def previous(t):
        if t == 0:
            return ⟦g⟧
        x = t - 1
        while x > 0 and ⟦h⟧:
            x = x - 1
        return x
    return previous
`) },
      'fa25m1-4d': { exam:'fa25m1', number:'4(d)', title:'We’re Going Up — sum_below', points:0,
        intro:'A+ part: implement `sum_below(f, n)` without `cap`, `max_term`, or `reverse`, and do not use `if`, `else`, `[` or `]`.',
        code:code(`
def sum_below(f, n):
    assert f(n), 'n is not a term'
    return sum_sequence(⟦i⟧)
`) },
    },
    questions:[
      {id:'fa25m1-1a',problem:'fa25m1-1',label:'(a)',points:2,topics:['hof','env'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by `print(print(face))`?'},
      {id:'fa25m1-1b',problem:'fa25m1-1',label:'(b)',points:4,topics:['hof','env'],difficulty:'hard',type:'short_answer',prompt:'What is displayed by `make_something(print)(8)`?'},
      {id:'fa25m1-2a',problem:'fa25m1-2',label:'(a)',points:2,topics:['env'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by the call to `print` on line 3?'},
      {id:'fa25m1-2b',problem:'fa25m1-2',label:'(b)',points:2,topics:['env'],difficulty:'medium',type:'single_choice',prompt:'What is displayed by the call to `print` on line 6?',choices:['21','22','23','31','32','33']},
      {id:'fa25m1-2c',problem:'fa25m1-2',label:'(c)',points:1,topics:['env'],difficulty:'easy',type:'single_choice',prompt:'What is displayed by the call to `print` on line 15?',choices:['2','3','None']},
      {id:'fa25m1-3a',problem:'fa25m1-3',label:'(a)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'a',type:'single_choice',mono:true,prompt:'Fill in blank (a).',choices:['return False','return max(n) > last','return n % 10 > last','return n % 2 == 0 and n % 10 > last','odd = 0','odd = last','odd = n % 10','odd = max(n % 10, last)','odd = max(odd, last)']},
      {id:'fa25m1-3b',problem:'fa25m1-3',label:'(b)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'b',type:'code',prompt:'Fill in blank (b). You may not use `str`, `len`, `[` or `]`.'},
      {id:'fa25m1-3c',problem:'fa25m1-3',label:'(c)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'c',type:'single_choice',mono:true,prompt:'Fill in blank (c).',choices:['return False','return max(n) > last','return n % 10 > last','return n % 2 == 0 and n % 10 > last','odd = 0','odd = last','odd = n % 10','odd = max(n % 10, last)','odd = max(odd, last)']},
      {id:'fa25m1-3d',problem:'fa25m1-3',label:'(d)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'d',type:'single_choice',mono:true,prompt:'Fill in blank (d).',choices:['True','False','odd == 0','odd > 0','last == 0','last > 0','last % 2 == 0','last % 2 == 1']},
      {id:'fa25m1-4a-a',problem:'fa25m1-4a',label:'i.',points:2,topics:['hof'],difficulty:'easy',blank:'a',type:'code',prompt:'Fill in blank (a).'},
      {id:'fa25m1-4a-b',problem:'fa25m1-4a',label:'ii.',points:2,topics:['hof'],difficulty:'easy',blank:'b',type:'code',prompt:'Fill in blank (b).'},
      {id:'fa25m1-4a-c',problem:'fa25m1-4a',label:'iii.',points:2,topics:['hof','fundamentals'],difficulty:'easy',blank:'c',type:'single_choice',mono:true,prompt:'Fill in blank (c).',choices:['total + 1','total + t','total + f','total + fifty_evens','total + f(t)','total + fifty_evens(t)']},
      {id:'fa25m1-4b-d',problem:'fa25m1-4b',label:'i.',points:2,topics:['hof'],difficulty:'medium',blank:'d',type:'code',prompt:'Fill in blank (d).'},
      {id:'fa25m1-4b-e',problem:'fa25m1-4b',label:'ii.',points:2,topics:['hof'],difficulty:'medium',blank:'e',type:'single_choice',mono:true,prompt:'Fill in blank (e).',choices:['t = 0','n += 1','n -= 1','t += 1','t -= 1','t = f(t)','t = next_square(t)','return n','return t','return 0']},
      {id:'fa25m1-4b-f',problem:'fa25m1-4b',label:'iii.',points:2,topics:['hof'],difficulty:'medium',blank:'f',type:'single_choice',mono:true,prompt:'Fill in blank (f).',choices:['n','t','f','f(t)','next_square','next_square(t)']},
      {id:'fa25m1-4c-g',problem:'fa25m1-4c',label:'i.',points:2,topics:['hof'],difficulty:'medium',blank:'g',type:'code',prompt:'Fill in blank (g).'},
      {id:'fa25m1-4c-h',problem:'fa25m1-4c',label:'ii.',points:2,topics:['hof'],difficulty:'medium',blank:'h',type:'code',prompt:'Fill in blank (h).'},
      {id:'fa25m1-4d-i',problem:'fa25m1-4d',label:'A+',points:0,topics:['hof'],difficulty:'hard',blank:'i',type:'code',prompt:'Fill in blank (i).'},
    ],
    answers:{
      'fa25m1-1a':{accepted:['-7\nNone','-7\nNone']}, 'fa25m1-1b':{accepted:['6\n8\n8\nNone']},
      'fa25m1-2a':{accepted:['None 2']}, 'fa25m1-2b':{correct:5}, 'fa25m1-2c':{correct:1},
      'fa25m1-3a':{correct:8}, 'fa25m1-3b':{accepted:['last > odd']}, 'fa25m1-3c':{correct:4}, 'fa25m1-3d':{correct:2},
      'fa25m1-4a-a':{accepted:['f(0)']}, 'fa25m1-4a-b':{accepted:['f(t)']}, 'fa25m1-4a-c':{correct:1},
      'fa25m1-4b-d':{accepted:['f(t) > n']}, 'fa25m1-4b-e':{correct:9}, 'fa25m1-4b-f':{correct:3},
      'fa25m1-4c-g':{accepted:['max_term(f)']}, 'fa25m1-4c-h':{accepted:['f(x) != t']},
      'fa25m1-4d-i':{accepted:['lambda u: (f(u) < n and f(u)) or 0','lambda t: int(f(t) < n)*f(t)','lambda u: f(u) - n and f(u)']},
    },
  });

  // ───────────────────────────── Spring 2025 Midterm 1 ─────────────────────────────
  add({
    problems:{
      'sp25m1-1':{exam:'sp25m1',number:'1',title:'What Would Python Print?',points:6,
        intro:'Answer the questions about this code. No errors occur.',
        code:code(`
def double(x):
    return 2 * x
def square(f):
    return lambda x: f(x) * f(x)
def inc(f):
    return lambda x: f(x + 1)
def triple(f):
    return lambda x: f(f(f(x)))
def put(x):
    return lambda f: f(x)
one = put(1)
triple(print)(5)
`)},
      'sp25m1-1d':{exam:'sp25m1',number:'1(d)',title:'What Would Python Print? — A+',points:0,
        intro:'This 0-point A+ part asks for one line written just after `triple(print)(5)` that doubles and adds one to all numbers in the answers to parts (b) and (c). No numbers, arithmetic symbols, or arithmetic functions; no reassignment of `triple` or `square`.'},
      'sp25m1-2':{exam:'sp25m1',number:'2',title:'Which One',points:8,
        intro:'Complete the environment diagram below. The calls to `print` are on lines 5, 14, 15, and 17.',
        code: code(`
x, y = 1, 2

def this(x):
    x = 3
    print(y)
    return 4

def which(x, f):
    def this(x):
        x = 5
        return y
    y = 6
    y = f(x)
    print(this(y))
    return lambda: (print(x) or y)

print(which(7, this)())
`),
        lineNumbers: true,
        illustration: { src: 'assets/sp25m1-q2-05.png', width: 1020, height: 1320, alt: 'Spring 2025 Midterm 1, Question 2: code and blank environment diagram for the calls to print on lines 5, 14, 15, and 17.' }},
      'sp25m1-3a':{exam:'sp25m1',number:'3(a)',title:'Legit Digit — all_digits',points:4,
        intro:'Implement `all_digits`, which returns whether `cond(d)` is true for every digit `d` of positive `n`.',
        code:code(`
def all_digits(n, cond):
    while n:
        if ⟦a⟧:
            ⟦b⟧
        n = n // 10
    return ⟦c⟧
`)},
      'sp25m1-3b':{exam:'sp25m1',number:'3(b)',title:'Legit Digit — prefix_digits',points:3,
        intro:'Implement `prefix_digits` using `all_digits` and `process`. A prefix is `n // pow(10, p)` for a non-negative `p`.',
        code:code(`
def process(n, check):
    while n:
        if check(n):
            return n
        n = n // 10
    return 0

def prefix_digits(n, cond):
    return process(n, lambda k: ⟦d⟧)
`)},
      'sp25m1-3c':{exam:'sp25m1',number:'3(c)',title:'Legit Digit — reimplemented',points:6,
        intro:'Reimplement `prefix_digits` without calling `all_digits` or `process`.',
        code:code(`
def prefix_digits(n, cond):
    k = 0
    while n >= ⟦e⟧:
        if cond(⟦f⟧):
            k += 1
        else:
            n = n // 10
            ⟦g⟧
    return n
`)},
      'sp25m1-4':{exam:'sp25m1',number:'4',title:'Hailstone Returns',points:4,
        intro:'Implement `hailstone`, which prints each numbered update in a hailstone sequence.',
        code:code(`
def hailstone(n):
    def f():
        if n % 2 == 1:
            m = 3 * n + 1
        else:
            m = n // 2
        ⟦a⟧
        ⟦b⟧
    k = 1
    while n > 1:
        k, n = k + 1, f()
`)},
      'sp25m1-5':{exam:'sp25m1',number:'5',title:'It Takes Two',points:4,
        intro:'Implement `at_least_two`, which returns whether at least two arguments are true values.',
        code:code(`
def at_least_two(x, y, z):
    if ⟦a⟧:
        return ⟦b⟧
    else:
        return ⟦c⟧
`)},
    },
    questions:[
      {id:'sp25m1-1a',problem:'sp25m1-1',label:'(a)',points:2,topics:['hof'],difficulty:'easy',type:'short_answer',prompt:'What is displayed by the last line?'},
      {id:'sp25m1-1b',problem:'sp25m1-1',label:'(b)',points:2,topics:['hof'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by `print(one(square(double)))`?'},
      {id:'sp25m1-1c',problem:'sp25m1-1',label:'(c)',points:2,topics:['hof'],difficulty:'hard',type:'short_answer',prompt:'What is displayed by `print(inc(put)(1)(triple(double)))`?'},
      {id:'sp25m1-1d',problem:'sp25m1-1d',label:'A+',points:0,topics:['hof'],difficulty:'hard',type:'code',prompt:'Write one line of code after `triple(print)(5)` that transforms the answers to (b) and (c).'},
      {id:'sp25m1-2a',problem:'sp25m1-2',label:'(a)',points:2,topics:['env'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by the call to `print` on line 5?'},
      {id:'sp25m1-2b',problem:'sp25m1-2',label:'(b)',points:2,topics:['env'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by the call to `print` on line 14?'},
      {id:'sp25m1-2c',problem:'sp25m1-2',label:'(c)',points:2,topics:['env'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by the call to `print` on line 15?'},
      {id:'sp25m1-2d',problem:'sp25m1-2',label:'(d)',points:2,topics:['env'],difficulty:'medium',type:'short_answer',prompt:'What is displayed by the call to `print` on line 17?'},
      {id:'sp25m1-3a-a',problem:'sp25m1-3a',label:'i.',points:2,topics:['fundamentals'],difficulty:'medium',blank:'a',type:'code',prompt:'Fill in blank (a).'},
      {id:'sp25m1-3a-b',problem:'sp25m1-3a',label:'ii.',points:1,topics:['fundamentals'],difficulty:'easy',blank:'b',type:'single_choice',mono:true,prompt:'Fill in blank (b).',choices:['n = n % 10','n = n * 10','return True','return False','return odd','return cond']},
      {id:'sp25m1-3a-c',problem:'sp25m1-3a',label:'iii.',points:1,topics:['fundamentals'],difficulty:'easy',blank:'c',type:'single_choice',mono:true,prompt:'Fill in blank (c).',choices:['n','True','False','odd(n)','cond(n)']},
      {id:'sp25m1-3b-d',problem:'sp25m1-3b',label:'i.',points:3,topics:['hof','fundamentals'],difficulty:'medium',blank:'d',type:'single_choice',mono:true,prompt:'Fill in blank (d).',choices:['all_digits(n, cond)','all_digits(k, cond)','all_digits(n, cond(n))','all_digits(k, cond(k))','lambda cond: all_digits(n, cond)','lambda cond: all_digits(k, cond)','lambda cond: all_digits(n, cond(n))','lambda cond: all_digits(k, cond(k))','all_digits(n, lambda n: cond)','all_digits(k, lambda n: cond)','all_digits(n, cond(lambda n: n))','all_digits(k, cond(lambda n: k))']},
      {id:'sp25m1-3c-e',problem:'sp25m1-3c',label:'i.',points:2,topics:['fundamentals'],difficulty:'medium',blank:'e',type:'single_choice',mono:true,prompt:'Fill in blank (e).',choices:['0','k','k // 10','pow(10, k)']},
      {id:'sp25m1-3c-f',problem:'sp25m1-3c',label:'ii.',points:2,topics:['fundamentals'],difficulty:'medium',blank:'f',type:'single_choice',mono:true,prompt:'Fill in blank (f).',choices:['n % 10','n // 10 % 10','n % pow(10, k)','n // pow(10, k)','n // 10 % pow(10, k)','n // pow(10, k) % 10']},
      {id:'sp25m1-3c-g',problem:'sp25m1-3c',label:'iii.',points:2,topics:['fundamentals'],difficulty:'medium',blank:'g',type:'code',prompt:'Fill in blank (g). You may not call `all_digits` or `process`.'},
      {id:'sp25m1-4a',problem:'sp25m1-4',label:'(a)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'a',type:'single_choice',mono:true,prompt:'Fill in blank (a).',choices:["print(k, n, ->, m)","print(k, n, '->', m)","print(k - 1, n, ->, m)","print(k - 1, n, '->', m)","Impossible"]},
      {id:'sp25m1-4b',problem:'sp25m1-4',label:'(b)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'b',type:'single_choice',mono:true,prompt:'Fill in blank (b).',choices:['Impossible','return m']},
      {id:'sp25m1-5a',problem:'sp25m1-5',label:'(a)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'a',type:'single_choice',mono:true,prompt:'Fill in blank (a).',choices:['x','x == True','x and y','x == True and y == True']},
      {id:'sp25m1-5b',problem:'sp25m1-5',label:'(b)',points:1,topics:['fundamentals'],difficulty:'easy',blank:'b',type:'multi_select',mono:true,prompt:'Fill in blank (b). Select all correct answers.',choices:['y or z','y and z','bool(y or z)','bool(y and z)','not(y or z)','not(y and z)']},
      {id:'sp25m1-5c',problem:'sp25m1-5',label:'(c)',points:1,topics:['fundamentals'],difficulty:'easy',blank:'c',type:'multi_select',mono:true,prompt:'Fill in blank (c). Select all correct answers.',choices:['y or z','y and z','bool(y or z)','bool(y and z)','not(y or z)','not(y and z)']},
    ],
    answers:{
      'sp25m1-1a':{accepted:['5\nNone\nNone','5\nNone\nNone']}, 'sp25m1-1b':{accepted:['4']}, 'sp25m1-1c':{accepted:['16']},
      'sp25m1-1d':{accepted:['print = (lambda f: lambda x: f(double(x)))(inc(print))','print = (lambda f: lambda x: inc(f)(double(x)))(print)','f, print = inc(print), lambda x: f(double(x))','f, print = print, lambda x: inc(f)(double(x))']},
      'sp25m1-2a':{accepted:['2']}, 'sp25m1-2b':{accepted:['4']}, 'sp25m1-2c':{accepted:['7']}, 'sp25m1-2d':{accepted:['4']},
      'sp25m1-3a-a':{accepted:['not cond(n % 10)']}, 'sp25m1-3a-b':{correct:3}, 'sp25m1-3a-c':{correct:1},
      'sp25m1-3b-d':{correct:1}, 'sp25m1-3c-e':{correct:3}, 'sp25m1-3c-f':{correct:5}, 'sp25m1-3c-g':{accepted:['k = 0']},
      'sp25m1-4a':{correct:1}, 'sp25m1-4b':{correct:1}, 'sp25m1-5a':{correct:0}, 'sp25m1-5b':{correct:[2]}, 'sp25m1-5c':{correct:[3]},
    },
  });

  // ───────────────────────────── Fall 2026 Midterm 1 ─────────────────────────────
  add({
    problems:{
      'fa26m1-1':{exam:'fa26m1',number:'1',title:'What Would Python Display?',points:6,
        intro:'Complete the interactive interpreter output. For a function value write `FUNCTION`; if an error occurs write `ERROR`.',
        code:code(`
>>> z = 'but'
>>> f = lambda g: g(z)
>>> z = 'so'
>>> x, y = print(1 or 2), (3 and 0)
(a)
>>> print(print(x, '=', y), '+', f(print), '= zero?')
(b) (c) (d)
`)},
      'fa26m1-2':{exam:'fa26m1',number:'2',title:'New Print',points:4,
        intro:'Write what this code displays.',
        code:code(`
def new_print(print):
    def f(x):
        value = print(x)
        if value != None:
            return print('What?')
        return x
    return f
og = print
print = new_print(print)
print = new_print(print)
og('print returned', print(2))
`)},
      'fa26m1-3':{exam:'fa26m1',number:'3',title:'Long Odds',points:4,
        intro:'A group is a consecutive sequence of digits that are either all odd or all even. Implement `num_long_groups` without the restricted characters named in the exam.',
        code:code(`
def num_long_groups(n, k):
    assert n > 0 and k > 0
    group_size, count = 0, 0
    while n:
        group_size += 1
        if ⟦a⟧:
            count += 1
        if ⟦b⟧:
            group_size = 0
        n = n // 10
    return count
`)},
      'fa26m1-4a':{exam:'fa26m1',number:'4.1',title:'Space Between — gap',points:4,
        intro:'Implement `gap`, which returns the largest absolute difference between consecutive terms `term(1)` through `term(n)`.',
        code:code(`
def gap(n, term):
    k, largest = 1, 0
    while ⟦a⟧:
        largest = ⟦b⟧
        k = k + 1
    return largest
`)},
      'fa26m1-4b':{exam:'fa26m1',number:'4.2',title:'Space Between — odd_gap',points:2,
        intro:'Implement `odd_gap`, which only examines odd inputs to `term` and calls `gap`.',
        code:code(`
def odd_gap(n, term):
    return gap((n + 1) // 2, ⟦c⟧)
`)},
      'fa26m1-4c':{exam:'fa26m1',number:'4.3',title:'Space Between — make_gap',points:0,
        intro:'A+ part: `make_gap(use)` uses `gap` and helper `f` to include only inputs for which `use` is true.',
        code:code(`
def f(use, go, then):
    y, i = 0, 0
    while go(y, i):
        i += 1
        if use(i):
            y += 1
    return then(y, i)

def make_gap(use):
    return lambda n, term: gap(⟦d⟧)
`)},
    },
    questions:[
      {id:'fa26m1-1a',problem:'fa26m1-1',label:'(a)',points:1,topics:['fundamentals','hof'],difficulty:'easy',type:'short_answer',prompt:'Fill in blank (a).'},
      {id:'fa26m1-1b',problem:'fa26m1-1',label:'(b)',points:2,topics:['hof'],difficulty:'easy',type:'short_answer',prompt:'Fill in blank (b).'},
      {id:'fa26m1-1c',problem:'fa26m1-1',label:'(c)',points:1,topics:['hof'],difficulty:'easy',type:'short_answer',prompt:'Fill in blank (c).'},
      {id:'fa26m1-1d',problem:'fa26m1-1',label:'(d)',points:2,topics:['hof'],difficulty:'medium',type:'short_answer',prompt:'Fill in blank (d).'},
      {id:'fa26m1-2a',problem:'fa26m1-2',label:'(a)',points:4,topics:['hof','env'],difficulty:'hard',type:'short_answer',prompt:'Write the complete displayed output.'},
      {id:'fa26m1-3a',problem:'fa26m1-3',label:'(a)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'a',type:'single_choice',mono:true,prompt:'Fill in blank (a).',choices:['group_size < k','group_size <= k','group_size > k','group_size >= k','group_size == k','group_size != k','group_size % k == 0','group_size % k != 0']},
      {id:'fa26m1-3b',problem:'fa26m1-3',label:'(b)',points:2,topics:['fundamentals'],difficulty:'medium',blank:'b',type:'code',prompt:'Fill in blank (b).'},
      {id:'fa26m1-4a-a',problem:'fa26m1-4a',label:'(a)',points:1,topics:['fundamentals','hof'],difficulty:'easy',blank:'a',type:'single_choice',mono:true,prompt:'Fill in blank (a).',choices:['k < n - 1','k < n','k < n + 1','k < n + 2']},
      {id:'fa26m1-4a-b',problem:'fa26m1-4a',label:'(b)',points:3,topics:['fundamentals','hof'],difficulty:'medium',blank:'b',type:'code',prompt:'Fill in blank (b).'},
      {id:'fa26m1-4b-c',problem:'fa26m1-4b',label:'(c)',points:2,topics:['hof'],difficulty:'medium',blank:'c',type:'code',prompt:'Fill in blank (c).'},
      {id:'fa26m1-4c-d',problem:'fa26m1-4c',label:'A+',points:0,topics:['hof','fundamentals'],difficulty:'hard',blank:'d',type:'code',prompt:'Fill in the blank in `make_gap`.'},
    ],
    answers:{
      'fa26m1-1a':{accepted:['1']}, 'fa26m1-1b':{accepted:['None = 0']},
      'fa26m1-1c':{accepted:['so']}, 'fa26m1-1d':{accepted:['None + None = zero?']},
      'fa26m1-2a':{accepted:['2\nWhat?\nprint returned What?']},
      'fa26m1-3a':{correct:3}, 'fa26m1-3b':{accepted:['n % 2 != n // 10 % 2']},
      'fa26m1-4a-a':{correct:1}, 'fa26m1-4a-b':{accepted:['max(largest, abs(term(k + 1) - term(k)))','max(largest, abs(term(k+1)-term(k)))']},
      'fa26m1-4b-c':{accepted:['lambda k: term(2 * k - 1)','lambda k: term(2*k-1)']},
      'fa26m1-4c-d':{accepted:['f(use, lambda y, i: i < n, lambda y, i: y), lambda k: term(f(use, lambda y, i: y < k, lambda y, i: i))']},
    },
  });
})();
