// Past CS 61A Midterm 1 exams for Fall 2020, Fall 2021, Fall 2022, and Fall 2023.
// Source: the exam and official solution PDFs in mt1/exams and mt1/solutions,
// transcribed from mt1-extracted text for a personal/prototype build.
// Permission to republish/transcribe was confirmed by course staff.
(function () {
  const B = window.CS61A_BANK;
  const code = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

  const EXAMS = {
    fa20m1: { id: 'fa20m1', label: 'Fall 2020 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    fa21m1: { id: 'fa21m1', label: 'Fall 2021 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    fa22m1: { id: 'fa22m1', label: 'Fall 2022 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    fa23m1: { id: 'fa23m1', label: 'Fall 2023 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
  };

  const PROBLEMS = {
    'fa20m1-1': {
      exam: 'fa20m1', number: '1', title: 'Down for the Count', points: 14,
      intro: 'A digit is a non-negative integer less than 10. Integers contain digits. The examples include 21, 474, 400, -77, and 0. You may call built-in functions that do not require import, and may call functions defined in earlier parts. Restrictions: do not call `str` or `repr` or use `[` or `]`.',
      code: code(`
def count(element, box):
    """Count how many times digit element appears in integer box."""
    assert element >= 0 and element < 10
    ⟦a⟧
    total = 0
    while box > 0:
        if ⟦b⟧:
            total = ⟦c⟧
        box = box // 10
    return total

def count_nine(element, box):
    """Count appearances not adjacent to a 9."""
    assert element >= 0 and element < 10
    assert box >= 0
    nine, total = False, 0
    while box > 0:
        if ⟦d⟧ and not (nine or ⟦e⟧):
            total = ⟦f⟧
        nine = ⟦g⟧ == 9
        box = box // 10
    return total

def fit(pegs, holes):
    """Return whether each digit in pegs occurs enough times in holes."""
    i = 0
    while i <= ⟦h⟧:
        if ⟦i⟧:
            ⟦j⟧
        i = i + 1
    return ⟦k⟧
`),
    },
    'fa20m1-2': {
      exam: 'fa20m1', number: '2', title: 'Mystery Function', points: 8,
      intro: 'Assume `mystery` is a deterministic pure function that takes one integer argument, returns an integer, and never errors.',
      code: code(`
def add_two(y):
    return y + 2

def two(y):
    return 2

def constant(k):
    def ignore(x):
        return k
    return ignore

def diff(f, g):
    return lambda z: abs(f(z) - g(z))
`),
      outro: 'Two functions have identical behavior if they return equal values or return functions with identical behavior for every argument that does not cause an error.',
    },
    'fa20m1-3': {
      exam: 'fa20m1', number: '3', title: 'Please Register to Vote', points: 8,
      intro: 'Fill in each blank so that the code matches the environment diagram. Each blank may contain only one statement or expression.',
      code: code(`
def vote(vote):
    please = ⟦a⟧
    ⟦b⟧ = ty + 3
    return please

ty = 1
register = ⟦c⟧(lambda nov: nov + ty)
⟦d⟧
register(⟦e⟧)
`),
      illustration: { src: 'assets/fa20-mt1-q3-p11.png', width: 918, height: 1188, alt: 'From the Fall 2020 exam: the target environment diagram for `vote`, `register`, and the lambda expressions, plus the first three code blanks. The Global frame binds ty to 3, vote to a function, and register to a lambda. Frames f1, f2, and f3 show their parent, bindings, and blank or known return values.' },
    },
    'fa20m1-4': {
      exam: 'fa20m1', number: '4', title: 'Amazing Job Growth', points: 10,
      code: code(`
def growth(baseline):
    """Return a repeatable function whose calls print differences from the minimum."""
    def increase(observed):
        under = ⟦a⟧
        print(observed - under)
        return ⟦b⟧
    return increase

def square(x):
    return x * x

def maxer(smoke):
    """Return a repeatable function fire(y) that prints the largest smoke(y)."""
    def fire(y):
        ⟦c⟧
        def haze(z):
            if ⟦d⟧:
                z = y
            return ⟦e⟧
        return haze
    return fire
`),
    },

    'fa21m1-1': {
      exam: 'fa21m1', number: '1', title: 'What Would Python Display?', points: 8,
      intro: 'Answer in the order expressions and code are evaluated.',
      code: code(`
def os(ki):
    t = -1
    i = 5
    t = 7
    while i > 3:
        t = i - 4 and i + 4
        os(i - 2)
        i, j = i - 1, i * 2
        s = i

def tik(tok):
    def insta(gram):
        print(tok, gram)
    return insta
`),
    },
    'fa21m1-2': {
      exam: 'fa21m1', number: '2', title: '31 Cal Olympians', points: 5,
      intro: 'Complete the labeled blanks in the environment diagram; the relevant code needed to fill the blanks is shown in the diagram.',
      illustration: { src: 'assets/fa21-mt1-q2-p5.png', width: 918, height: 1188, alt: 'From the Fall 2021 exam: an environment diagram with Global bindings olympics = 2020, held = 2021, and the swim, row, and hand functions. Frames f1 through f4 are partly filled, with arrows to functions and blanks labeled (a), (b), (c), (d), and (e).' },
    },
    'fa21m1-3a': {
      exam: 'fa21m1', number: '3(a)', title: 'All Hail the Stone — hail_min', points: 8,
      intro: 'A hailstone sequence starts with n and repeatedly uses `next_hail(k)`: even numbers are divided by 2; odd numbers become `3*k+1`. It ends at 1.',
      code: code(`
from operator import add, mul

def next_hail(k):
    assert k > 1
    if k % 2 == 0:
        return k // 2
    return 3 * k + 1

def hail_min(n, measure):
    apple = ⟦a⟧
    while n > 1:
        n = next_hail(n)
        if ⟦b⟧:
            ⟦c⟧
    return ⟦d⟧
`),
    },
    'fa21m1-3b': {
      exam: 'fa21m1', number: '3(b)', title: 'All Hail the Stone — sum_some', points: 6,
      code: code(`
def sum_some(select):
    def f(total, k):
        if ⟦a⟧:
            return ⟦b⟧(total, k)
        return ⟦c⟧
    ⟦d⟧
`),
    },
    'fa21m1-3c': {
      exam: 'fa21m1', number: '3(c)', title: 'All Hail the Stone — hail_odd_sum', points: 5,
      intro: 'Include `sum_some` in the implementation.',
      code: code(`
def hail_odd_sum(n):
    return ⟦a⟧(⟦b⟧, ⟦c⟧)
`),
    },
    'fa21m1-3d': {
      exam: 'fa21m1', number: '3(d)', title: 'All Hail the Stone — hail', points: 8,
      code: code(`
def hail(n):
    assert n > 1
    def check(k):
        if ⟦a⟧:
            return True
        if ⟦b⟧:
            return False
        return ⟦c⟧
    return ⟦d⟧
`),
    },

    'fa22m1-1': {
      exam: 'fa22m1', number: '1', title: 'What Would Python Display?', points: 4,
      code: code(`
bear = -1
oski = lambda print: print(bear)
bear = -2
s = "Knock"
`),
    },
    'fa22m1-2': {
      exam: 'fa22m1', number: '2', title: 'Don’t Call Me, I’ll Call You', points: 12,
      intro: 'Complete the environment diagram through the second call to `f` and explain the error. The diagram is shown as it appears in the exam.',
      code: code(`
def f(x):
    y = max(x * x, 3 * x)
    def zero(t):
        if t(x) > 0:
            return y
        return 0
    return zero

y = 1
while y < 10:
    if f(y)(lambda z: z - y + 10):
        max = y
    y = y + 1
`),
      illustration: { src: 'assets/fa22-mt1-q2-p3.png', width: 918, height: 1188, alt: 'From the Fall 2022 exam: the `f`/`zero` code and an environment diagram. Global has blanks for f, y, and max; f1 and f2 show blanks for x, y, zero, Return values, and lambdas; f3 and f4 show the second call and stop before completion.' },
    },
    'fa22m1-3a': {
      exam: 'fa22m1', number: '3(a)', title: 'It’s Perfect — classify', points: 4,
      code: code(`
def classify(n):
    total, k = 0, 1
    while __<BLANK 1>__:
        if __<BLANK 2>__:
            __<BLANK 3>__
        k = k + 1
    if total == n:
        return 'perfect'
    elif __<BLANK 4>__:
        return 'deficient'
    else:
        return 'abundant'
`),
    },
    'fa22m1-3b': {
      exam: 'fa22m1', number: '3(b)', title: 'It’s Perfect — nearest_perfect', points: 6,
      code: code(`
def nearest_perfect(n):
    k = 0
    while True:
        if __<BLANK 5>__:
            __<BLANK 6>__
        if __<BLANK 7>__:
            k = -k
        else:
            __<BLANK 8>__
`),
    },
    'fa22m1-4': {
      exam: 'fa22m1', number: '4', title: 'Super Powers', points: 4,
      intro: '`power` means repeated application: `f^2(x) = f(f(x))`.',
    },
    'fa22m1-5': {
      exam: 'fa22m1', number: '5', title: 'A+ Question 1: Busy Beaver', points: 0,
      intro: 'This is an A+ question and is not worth regular points.',
      code: code(`
def b(f):
    """Evaluate f() 64 times."""
    (lambda g: g(g(g(g(g(g(⟦a⟧)))))))(⟦b⟧)⟦c⟧
`),
    },

    'fa23m1-1': {
      exam: 'fa23m1', number: '1', title: 'What Would Python Display?', points: 6,
      code: code(`
cat = 3
def dog():
    return cat
def hog():
    cat = 4
    print(cat, dog())
cat = 5
`),
    },
    'fa23m1-2': {
      exam: 'fa23m1', number: '2', title: 'An Odd Implementation of Even', points: 8,
      intro: 'Complete the environment diagram and answer the labeled blanks. The diagram and the partial implementation are shown as they appear in the exam.',
      illustration: { src: 'assets/fa23-mt1-q2-p4.png', width: 918, height: 1188, alt: 'From the Fall 2023 exam: an environment diagram for `even(f, n)`, its nested `check(h)` function, and a lambda. Global binds even. Frames f1, f2, and f3 show the parent, f/h/n/check/even bindings, and labeled blanks (a) through (f).' },
    },
    'fa23m1-3a': {
      exam: 'fa23m1', number: '3(a)', title: 'In Your Prime — smallest_gap', points: 6,
      code: code(`
def smallest_gap(k):
    p, q = 2, 3
    while ⟦a⟧:
        p, q = ⟦b⟧
        while ⟦c⟧:
            q = q + 1
    return p
`),
    },
    'fa23m1-3b': {
      exam: 'fa23m1', number: '3(b)', title: 'In Your Prime — plus_one', points: 5,
      code: code(`
def plus_one(a, b):
    assert a > 0 and b > 0 and a != b
    if ⟦d⟧:
        f = ⟦e⟧
    else:
        f = ⟦f⟧
    return f(a, b) + 1
`),
    },
    'fa23m1-4a': {
      exam: 'fa23m1', number: '4(a)', title: 'Choose Wisely — only', points: 9,
      code: code(`
def only(n, t):
    keep = 0
    while n:
        n, d = n // 10, n % 10
        if ⟦a⟧:
            keep = 10 * keep + ⟦b⟧
    ⟦c⟧:
        ⟦d⟧
    return n
`),
    },
    'fa23m1-4b': {
      exam: 'fa23m1', number: '4(b)', title: 'Choose Wisely — every', points: 6,
      code: code(`
def every(t):
    def digit(n):
        assert n > 0
        while n:
            if ⟦e⟧:
                ⟦f⟧
            n = n // 10
        return ⟦g⟧
    return ⟦h⟧
`),
    },
    'fa23m1-4c': {
      exam: 'fa23m1', number: '4(c)', title: 'A+ — even_odd', points: 0,
      intro: 'This A+ question is not worth regular points. A positive integer `n` has both even and odd digits. Return whether all odd digits are larger than the last (right-most) even digit.',
      code: code(`
def even_odd(n):
    return ⟦a⟧
`),
    },
  };

  const QUESTIONS = [
    { id:'fa20m1-1a', problem:'fa20m1-1', label:'i.', points:2, topics:['fundamentals'], difficulty:'medium', blank:'a', type:'short_answer', prompt:'Fill blank (a) in `count`.' },
    { id:'fa20m1-1b', problem:'fa20m1-1', label:'ii.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'b', type:'single_choice', mono:true, prompt:'Which expression could fill blank (b)?', choices:['box == element','box % 10 == element','box % element == 0','box % element > 0'] },
    { id:'fa20m1-1c', problem:'fa20m1-1', label:'iii.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'c', type:'single_choice', mono:true, prompt:'Which expression could fill blank (c)?', choices:['total + 1','element','total + element','box % 10','total + box % 10'] },
    { id:'fa20m1-1d', problem:'fa20m1-1', label:'i.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'d', type:'single_choice', mono:true, prompt:'Which expression could fill blank (a) in `count_nine`?', choices:['box == element','box % 10 == element','box % element == 0','box % element > 0'] },
    { id:'fa20m1-1e', problem:'fa20m1-1', label:'ii.', points:2, topics:['fundamentals'], difficulty:'medium', blank:'e', type:'short_answer', prompt:'Fill blank (b) in `count_nine`.' },
    { id:'fa20m1-1f', problem:'fa20m1-1', label:'iii.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'f', type:'single_choice', mono:true, prompt:'Which expression could fill blank (c) in `count_nine`?', choices:['total + 1','element','total + element','box % 10','total + box % 10'] },
    { id:'fa20m1-1g', problem:'fa20m1-1', label:'iv.', points:1, topics:['fundamentals'], difficulty:'medium', blank:'g', type:'short_answer', prompt:'Fill blank (d) in `count_nine`.' },
    { id:'fa20m1-1h', problem:'fa20m1-1', label:'i.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'h', type:'short_answer', prompt:'Fill blank (a) in `fit`.' },
    { id:'fa20m1-1i', problem:'fa20m1-1', label:'ii.', points:2, topics:['fundamentals','hof'], difficulty:'medium', blank:'i', type:'short_answer', prompt:'Fill blank (b) in `fit`.' },
    { id:'fa20m1-1j', problem:'fa20m1-1', label:'iii.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'j', type:'short_answer', prompt:'Fill blank (c) in `fit`.' },
    { id:'fa20m1-1k', problem:'fa20m1-1', label:'iv.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'k', type:'single_choice', mono:true, prompt:'Which expression could fill blank (d) in `fit`?', choices:['True','False','holes > pegs','pegs > holes','holes >= pegs','pegs >= holes'] },

    { id:'fa20m1-2a', problem:'fa20m1-2', label:'(a)', points:2, topics:['hof','env'], difficulty:'medium', type:'single_choice', mono:true, prompt:'What expression is behaviorally identical to `constant(2)`?', choices:['add_two','add_two(0)','add_two(2)','two','two(0)','two(2)','None of these'] },
    { id:'fa20m1-2b', problem:'fa20m1-2', label:'(b)', points:2, topics:['hof'], difficulty:'medium', type:'single_choice', mono:true, prompt:'What expression is behaviorally identical to `diff(constant(1), constant(-1))`?', choices:['constant','constant(0)','constant(2)','diff(constant, constant)','None of these'] },
    { id:'fa20m1-2c', problem:'fa20m1-2', label:'(c)', points:2, topics:['hof'], difficulty:'medium', type:'single_choice', mono:true, prompt:'What expression is behaviorally identical to `diff(mystery, mystery)`?', choices:['constant','constant(0)','constant(2)','diff(constant, constant)','constant(mystery)','mystery','None of these'] },
    { id:'fa20m1-2d', problem:'fa20m1-2', label:'(d)', points:2, topics:['hof'], difficulty:'hard', type:'single_choice', mono:true, prompt:'What expression is behaviorally identical to `diff(mystery, diff(mystery, mystery))`?', choices:['mystery','abs(mystery)','lambda y: abs(mystery(y))','lambda y: mystery(abs(y))','lambda y: lambda z: mystery(abs(y)) - mystery(abs(z))','lambda y: lambda z: abs(mystery(y)) - abs(mystery(z))','lambda y: lambda z: abs(mystery(y) - mystery(z))','None of these'] },

    { id:'fa20m1-3a', problem:'fa20m1-3', label:'(a)', points:2, topics:['hof','env'], difficulty:'hard', blank:'a', type:'single_choice', mono:true, prompt:'Which expression could fill blank (a)?', choices:['vote(ty)','vote(30)','vote','lambda nov: vote(nov) + third','lambda nov: vote(nov + third)','lambda nov: vote(nov) + ty','lambda nov: vote(nov + ty)'] },
    { id:'fa20m1-3b', problem:'fa20m1-3', label:'(b)', points:1, topics:['env'], difficulty:'easy', blank:'b', type:'single_choice', mono:true, prompt:'Which name could fill blank (b)?', choices:['third','ty','please','vote'] },
    { id:'fa20m1-3c', problem:'fa20m1-3', label:'(c)', points:1, topics:['env','hof'], difficulty:'easy', blank:'c', type:'single_choice', mono:true, prompt:'Which name could fill blank (c)?', choices:['third','ty','please','vote'] },
    { id:'fa20m1-3d', problem:'fa20m1-3', label:'(d)', points:2, topics:['env'], difficulty:'medium', blank:'d', type:'short_answer', prompt:'Fill blank (d).' },
    { id:'fa20m1-3e', problem:'fa20m1-3', label:'(e)', points:2, topics:['env','fundamentals'], difficulty:'medium', blank:'e', type:'multi_select', mono:true, prompt:'Which expressions could fill blank (e)? Check all that apply.', choices:['ty * 10','ty - 1 + 30','30','third + 26','(lambda x: x + x)(15)'] },

    { id:'fa20m1-4a', problem:'fa20m1-4', label:'(a) i.', points:2, topics:['hof'], difficulty:'medium', blank:'a', type:'short_answer', prompt:'Fill blank (a) in `growth`.' },
    { id:'fa20m1-4b', problem:'fa20m1-4', label:'(a) ii.', points:2, topics:['hof'], difficulty:'medium', blank:'b', type:'single_choice', mono:true, prompt:'Which expression could fill blank (b)?', choices:['increase','increase(under)','increase(observed)','increase(baseline)','growth','growth(under)','growth(observed)','growth(baseline)'] },
    { id:'fa20m1-4c', problem:'fa20m1-4', label:'(b) i.', points:2, topics:['hof'], difficulty:'medium', blank:'c', type:'short_answer', prompt:'Fill blank (a) in `maxer`. You may not write a return statement.' },
    { id:'fa20m1-4d', problem:'fa20m1-4', label:'(b) ii.', points:2, topics:['hof'], difficulty:'medium', blank:'d', type:'short_answer', prompt:'Fill blank (b) in `maxer`.' },
    { id:'fa20m1-4e', problem:'fa20m1-4', label:'(b) iii.', points:2, topics:['hof'], difficulty:'medium', blank:'e', type:'single_choice', mono:true, prompt:'Which expression could fill blank (c) in `maxer`?', choices:['y','smoke(y)','fire(y)','fire(smoke(y))','haze','haze(y)','haze(smoke(y))','z','smoke(z)','fire(z)','fire(smoke(z))','haze(z)','haze(smoke(z))'] },

    { id:'fa21m1-1a', problem:'fa21m1-1', label:'(a) i.', points:1, topics:['env'], difficulty:'easy', prompt:'What value is bound to `i` in the global frame?' },
    { id:'fa21m1-1b', problem:'fa21m1-1', label:'(a) ii.', points:1, topics:['env'], difficulty:'easy', prompt:'What value is bound to `j` in the global frame?' },
    { id:'fa21m1-1c', problem:'fa21m1-1', label:'(a) iii.', points:1, topics:['env'], difficulty:'easy', prompt:'What value is bound to `s` in the global frame?' },
    { id:'fa21m1-1d', problem:'fa21m1-1', label:'(a) iv.', points:1, topics:['env'], difficulty:'easy', prompt:'What value is bound to `t` in the global frame?' },
    { id:'fa21m1-1e', problem:'fa21m1-1', label:'(b)', points:4, topics:['hof','env'], difficulty:'hard', prompt:'What does `tik(tik(5)(print(6)))(print(7))` display?' },
    { id:'fa21m1-2a', problem:'fa21m1-2', label:'(a)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (a).' },
    { id:'fa21m1-2b', problem:'fa21m1-2', label:'(b)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'What is the parent of the function returned in f3?', choices:['parent=Global','parent=f1','parent=f2','parent=f3'] },
    { id:'fa21m1-2c', problem:'fa21m1-2', label:'(c)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Fill blank (c).', choices:['parent=Global','parent=f1','parent=f2','parent=f3'] },
    { id:'fa21m1-2d', problem:'fa21m1-2', label:'(d)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (d).' },
    { id:'fa21m1-2e', problem:'fa21m1-2', label:'(e)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (e).' },
    { id:'fa21m1-3a-a', problem:'fa21m1-3a', label:'i.', points:1, topics:['recursion'], difficulty:'easy', blank:'a', type:'short_answer', prompt:'Fill blank (a).' },
    { id:'fa21m1-3a-b', problem:'fa21m1-3a', label:'ii.', points:3, topics:['recursion'], difficulty:'medium', blank:'b', type:'short_answer', prompt:'Fill blank (b).' },
    { id:'fa21m1-3a-c', problem:'fa21m1-3a', label:'iii.', points:1, topics:['recursion'], difficulty:'easy', blank:'c', type:'short_answer', prompt:'Fill blank (c).' },
    { id:'fa21m1-3a-d', problem:'fa21m1-3a', label:'iv.', points:1, topics:['recursion'], difficulty:'easy', blank:'d', type:'multi_select', mono:true, prompt:'Which could fill blank (d)? Check all that apply.', choices:['n','apple','measure(n)','measure(apple)','min(n, apple)','min(measure(n), measure(apple))'] },
    { id:'fa21m1-3a-e', problem:'fa21m1-3a', label:'v.', points:2, topics:['recursion','hof'], difficulty:'medium', prompt:'What element is returned by `hail_min(n, lambda k: 1 - k % 2)` for n > 1?', choices:['Always n (the first element)','Always 1 (the last element)','The largest odd element','The largest even element','The smallest odd element','The smallest even element','The first odd element','The first even element'] },
    { id:'fa21m1-3b-a', problem:'fa21m1-3b', label:'i.', points:2, topics:['hof','recursion'], difficulty:'medium', blank:'a', type:'short_answer', prompt:'Fill blank (a).' },
    { id:'fa21m1-3b-b', problem:'fa21m1-3b', label:'ii.', points:1, topics:['hof'], difficulty:'easy', blank:'b', type:'multi_select', mono:true, prompt:'Which could fill blank (b)? Check all that apply.', choices:['add','mul','sum_some','total','f','hail_tally'] },
    { id:'fa21m1-3b-c', problem:'fa21m1-3b', label:'iii.', points:1, topics:['hof','recursion'], difficulty:'easy', blank:'c', type:'single_choice', mono:true, prompt:'Which could fill blank (c)?', choices:['k','total','total + k','hail_tally(k, sum_some)','hail_tally(total, sum_some)','hail_tally(total + k, sum_some)'] },
    { id:'fa21m1-3b-d', problem:'fa21m1-3b', label:'iv.', points:2, topics:['hof','recursion'], difficulty:'medium', blank:'d', type:'short_answer', prompt:'Fill blank (d).' },
    { id:'fa21m1-3c-a', problem:'fa21m1-3c', label:'i.', points:1, topics:['hof','recursion'], difficulty:'easy', blank:'a', type:'short_answer', prompt:'Fill blank (a).' },
    { id:'fa21m1-3c-b', problem:'fa21m1-3c', label:'ii.', points:1, topics:['hof','recursion'], difficulty:'easy', blank:'b', type:'short_answer', prompt:'Fill blank (b).' },
    { id:'fa21m1-3c-c', problem:'fa21m1-3c', label:'iii.', points:3, topics:['hof','recursion'], difficulty:'hard', blank:'c', type:'short_answer', prompt:'Fill blank (c). Include `sum_some`.' },
    { id:'fa21m1-3d-a', problem:'fa21m1-3d', label:'i.', points:2, topics:['hof','recursion'], difficulty:'medium', blank:'a', type:'short_answer', prompt:'Fill blank (a).' },
    { id:'fa21m1-3d-b', problem:'fa21m1-3d', label:'ii.', points:2, topics:['hof','recursion'], difficulty:'medium', blank:'b', type:'short_answer', prompt:'Fill blank (b).' },
    { id:'fa21m1-3d-c', problem:'fa21m1-3d', label:'iii.', points:2, topics:['hof','recursion'], difficulty:'medium', blank:'c', type:'short_answer', prompt:'Fill blank (c).' },
    { id:'fa21m1-3d-d', problem:'fa21m1-3d', label:'iv.', points:2, topics:['hof','recursion'], difficulty:'easy', blank:'d', type:'short_answer', prompt:'Fill blank (d).' },

    { id:'fa22m1-1a', problem:'fa22m1-1', label:'(a)', points:1, topics:['fundamentals'], difficulty:'easy', type:'single_choice', mono:true, prompt:'`(3 and 4) - 5`', choices:['-2','-1','1','2','Error'] },
    { id:'fa22m1-1b', problem:'fa22m1-1', label:'(b)', points:1, topics:['hof'], difficulty:'easy', type:'single_choice', mono:true, prompt:'`oski(abs)`', choices:['-2','-1','1','2','Function','Error'] },
    { id:'fa22m1-1c', problem:'fa22m1-1', label:'(c)', points:2, topics:['fundamentals','hof'], difficulty:'medium', type:'short_answer', prompt:"What does `print(print(print(s, s) or print(\"Who's There?\")), \"Who?\")` display?" },
    { id:'fa22m1-2a', problem:'fa22m1-2', label:'(a)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (a).' },
    { id:'fa22m1-2b', problem:'fa22m1-2', label:'(b)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (b).' },
    { id:'fa22m1-2c', problem:'fa22m1-2', label:'(c)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Which parent could fill blank (c)?', choices:['Global','f','f1'] },
    { id:'fa22m1-2d', problem:'fa22m1-2', label:'(d)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Which parent could fill blank (d)?', choices:['Global','f','f1'] },
    { id:'fa22m1-2e', problem:'fa22m1-2', label:'(e)', points:2, topics:['env','hof'], difficulty:'medium', prompt:'Fill blank (e).' },
    { id:'fa22m1-2f', problem:'fa22m1-2', label:'(f)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (f).' },
    { id:'fa22m1-2g', problem:'fa22m1-2', label:'(g)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Which parent could fill blank (g)?', choices:['Global','f','zero','f1','f2'] },
    { id:'fa22m1-2h', problem:'fa22m1-2', label:'(h)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (h).' },
    { id:'fa22m1-2i', problem:'fa22m1-2', label:'(i)', points:1, topics:['env'], difficulty:'easy', prompt:'Fill blank (i).' },
    { id:'fa22m1-2j', problem:'fa22m1-2', label:'(j)', points:2, topics:['env'], difficulty:'medium', prompt:'Explain in 10 words or less why the `int` object is not callable error occurred.' },
    { id:'fa22m1-3a-a', problem:'fa22m1-3a', label:'i.', points:1, topics:['fundamentals'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Fill BLANK 1.', choices:['k < n','k <= n','k < total','k <= total'] },
    { id:'fa22m1-3a-b', problem:'fa22m1-3a', label:'ii.', points:1, topics:['fundamentals'], difficulty:'easy', prompt:'Fill BLANK 2.' },
    { id:'fa22m1-3a-c', problem:'fa22m1-3a', label:'iii.', points:1, topics:['fundamentals'], difficulty:'easy', prompt:'Fill BLANK 3.' },
    { id:'fa22m1-3a-d', problem:'fa22m1-3a', label:'iv.', points:1, topics:['fundamentals'], difficulty:'easy', prompt:'Fill BLANK 4.' },
    { id:'fa22m1-3b-a', problem:'fa22m1-3b', label:'i.', points:2, topics:['fundamentals','recursion'], difficulty:'medium', prompt:'Fill BLANK 5.' },
    { id:'fa22m1-3b-b', problem:'fa22m1-3b', label:'ii.', points:1, topics:['fundamentals'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Fill BLANK 6.', choices:['n = n + k','n = n + 1','n = n - k','n = n - 1','return n + k','return n','return k'] },
    { id:'fa22m1-3b-c', problem:'fa22m1-3b', label:'iii.', points:1, topics:['fundamentals'], difficulty:'medium', prompt:'Fill BLANK 7.' },
    { id:'fa22m1-3b-d', problem:'fa22m1-3b', label:'iv.', points:2, topics:['fundamentals'], difficulty:'medium', prompt:'Fill BLANK 8.' },
    { id:'fa22m1-4a', problem:'fa22m1-4', label:'(a)', points:2, topics:['hof'], difficulty:'medium', type:'multi_select', mono:true, prompt:'Choose all correct implementations of `funsquare`.', choices:['A','B','C','D','E','F'] },
    { id:'fa22m1-4b', problem:'fa22m1-4', label:'(b)', points:1, topics:['hof'], difficulty:'easy', prompt:'Fill BLANK 1 to define `quadruple`.' },
    { id:'fa22m1-4c', problem:'fa22m1-4', label:'(c)', points:1, topics:['hof'], difficulty:'medium', prompt:'Fill BLANK 2 to define `funfourth` without a lambda.' },
    { id:'fa22m1-5a', problem:'fa22m1-5', label:'(a)', points:0, topics:['hof'], difficulty:'hard', blank:'a', type:'single_choice', mono:true, prompt:'Fill BLANK 1.', choices:['f','g','f()','g()'] },
    { id:'fa22m1-5b', problem:'fa22m1-5', label:'(b)', points:0, topics:['hof'], difficulty:'hard', blank:'b', type:'short_answer', prompt:'Fill BLANK 2; your answer may be at most 50 characters ignoring whitespace.' },
    { id:'fa22m1-5c', problem:'fa22m1-5', label:'(c)', points:0, topics:['hof'], difficulty:'hard', blank:'c', type:'single_choice', mono:true, prompt:'Fill BLANK 3.', choices:['()','(f)','(g)'] },

    { id:'fa23m1-1a', problem:'fa23m1-1', label:'(a)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'`dog(cat)`', choices:['3','4','5','Function','Error'] },
    { id:'fa23m1-1b', problem:'fa23m1-1', label:'(b)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'`dog()`', choices:['3','4','5','Function','Error'] },
    { id:'fa23m1-1c', problem:'fa23m1-1', label:'(c)', points:2, topics:['hof','env'], difficulty:'medium', prompt:'What does `print((lambda dog: print(dog()))(lambda: 6))` display?' },
    { id:'fa23m1-1d', problem:'fa23m1-1', label:'(d)', points:2, topics:['env'], difficulty:'easy', prompt:'What does `hog()` display?' },
    { id:'fa23m1-2a', problem:'fa23m1-2', label:'(a)', points:1, topics:['env','hof'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Fill blank (a).', choices:['func lambda(m) <line 11> [parent=Global]','func lambda(m) <line 11> [parent=f1]','func lambda(m, n) <line 11> [parent=Global]','func lambda(m, n) <line 11> [parent=f1]'] },
    { id:'fa23m1-2b', problem:'fa23m1-2', label:'(b)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Fill blank (b).', choices:['func check(f) [parent=Global]','func check(f) [parent=f1]','func check(h) [parent=Global]','func check(h) [parent=f1]'] },
    { id:'fa23m1-2c', problem:'fa23m1-2', label:'(c)', points:1, topics:['env','nonlocal'], difficulty:'medium', type:'single_choice', mono:true, prompt:'What value fills blank (c)?', choices:['None','A function named check','True','False','Blank: an error occurs before a value is returned.'] },
    { id:'fa23m1-2d', problem:'fa23m1-2', label:'(d)', points:1, topics:['env','hof'], difficulty:'easy', type:'single_choice', mono:true, prompt:'What does blank (d) bind?', choices:['f is bound to a lambda function.','h is bound to a lambda function.','f is bound to a number.','h is bound to a number.'] },
    { id:'fa23m1-2e', problem:'fa23m1-2', label:'(e)', points:1, topics:['env','nonlocal'], difficulty:'medium', type:'single_choice', mono:true, prompt:'What does blank (e) bind?', choices:['n is bound to a number.','m is bound to a number.','check is bound to True','check is bound to False','even is bound to True','even is bound to False','Blank: there is no name-value binding here.'] },
    { id:'fa23m1-2f', problem:'fa23m1-2', label:'(f)', points:1, topics:['env'], difficulty:'easy', type:'single_choice', mono:true, prompt:'Fill blank (f).', choices:['2','4','6','8','Blank: an error occurs before a value is returned.'] },
    { id:'fa23m1-2g', problem:'fa23m1-2', label:'(g)', points:2, topics:['env','nonlocal'], difficulty:'hard', type:'multi_select', prompt:'What problems are in the `even` implementation?', choices:['It does not call f on n for its original arguments f and n.','It does not correctly test whether f(n) is an even number.','It always stops without returning due to an error.','It always returns False regardless of the value of f(n).','None of the above, but there is some other error.','None of the above because there is no error.'] },
    { id:'fa23m1-3a-a', problem:'fa23m1-3a', label:'i.', points:2, topics:['fundamentals'], difficulty:'medium', blank:'a', type:'single_choice', mono:true, prompt:'Fill blank (a).', choices:['q - p == k','q - p != k','q - p >= k','q - p <= k','q - p > k','q - p < k'] },
    { id:'fa23m1-3a-b', problem:'fa23m1-3a', label:'ii.', points:2, topics:['fundamentals'], difficulty:'medium', blank:'b', type:'short_answer', prompt:'Fill blank (b).' },
    { id:'fa23m1-3a-c', problem:'fa23m1-3a', label:'iii.', points:2, topics:['fundamentals'], difficulty:'medium', blank:'c', type:'short_answer', prompt:'Fill blank (c). You may not use `and` or `or`.' },
    { id:'fa23m1-3b-a', problem:'fa23m1-3b', label:'i.', points:2, topics:['hof','fundamentals'], difficulty:'medium', blank:'d', type:'short_answer', prompt:'Fill blank (d).' },
    { id:'fa23m1-3b-b', problem:'fa23m1-3b', label:'ii.', points:1, topics:['hof','fundamentals'], difficulty:'easy', blank:'e', type:'single_choice', mono:true, prompt:'Fill blank (e).', choices:['max','min','max()','min()','max(a, b)','min(a, b)'] },
    { id:'fa23m1-3b-c', problem:'fa23m1-3b', label:'iii.', points:2, topics:['hof'], difficulty:'medium', blank:'f', type:'short_answer', prompt:'Fill blank (f).' },
    { id:'fa23m1-4a-a', problem:'fa23m1-4a', label:'i.', points:2, topics:['fundamentals'], difficulty:'easy', blank:'a', type:'short_answer', prompt:'Fill blank (a).' },
    { id:'fa23m1-4a-b', problem:'fa23m1-4a', label:'ii.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'b', type:'single_choice', mono:true, prompt:'Fill blank (b).', choices:['d','d // 10','n','n % 10','keep','keep % 10','keep // 10'] },
    { id:'fa23m1-4a-c', problem:'fa23m1-4a', label:'iii.', points:2, topics:['fundamentals'], difficulty:'medium', blank:'c', type:'single_choice', mono:true, prompt:'Fill blank (c).', choices:['if True','if n','if keep','if n > keep','if keep > n','while True','while n','while keep','while n > keep','while keep > n'] },
    { id:'fa23m1-4a-d', problem:'fa23m1-4a', label:'iv.', points:4, topics:['fundamentals'], difficulty:'hard', blank:'d', type:'short_answer', prompt:'Fill blank (d) with an assignment statement; assigning to multiple names is allowed.' },
    { id:'fa23m1-4b-a', problem:'fa23m1-4b', label:'i.', points:3, topics:['fundamentals','hof'], difficulty:'medium', blank:'e', type:'short_answer', prompt:'Fill blank (e).' },
    { id:'fa23m1-4b-b', problem:'fa23m1-4b', label:'ii.', points:1, topics:['fundamentals'], difficulty:'easy', blank:'f', type:'short_answer', prompt:'Fill blank (f).' },
    { id:'fa23m1-4b-c', problem:'fa23m1-4b', label:'iii.', points:1, topics:['fundamentals','hof'], difficulty:'easy', blank:'g', type:'single_choice', mono:true, prompt:'Fill blank (g).', choices:['every','digit','True','False','n > 0'] },
    { id:'fa23m1-4b-d', problem:'fa23m1-4b', label:'iv.', points:1, topics:['hof'], difficulty:'easy', blank:'h', type:'single_choice', mono:true, prompt:'Fill blank (h).', choices:['digit','digit()','digit(n)','lambda n: digit'] },
    { id:'fa23m1-4c-a', problem:'fa23m1-4c', label:'i.', points:0, topics:['fundamentals','hof'], difficulty:'hard', blank:'a', type:'short_answer', prompt:'Fill the blank with one return expression.' },
  ];

  const ANSWER_KEY = {
    'fa20m1-1a': { accepted:['box = abs(box)'] },
    'fa20m1-1b': { correct:1 },
    'fa20m1-1c': { correct:0 },
    'fa20m1-1d': { correct:1 },
    'fa20m1-1e': { accepted:['(box // 10) % 10 == 9'] },
    'fa20m1-1f': { correct:0 },
    'fa20m1-1g': { accepted:['box % 10'] },
    'fa20m1-1h': { accepted:['9'] },
    'fa20m1-1i': { accepted:['count(i, pegs) > count(i, holes)'] },
    'fa20m1-1j': { accepted:['return False'] },
    'fa20m1-1k': { correct:0 },
    'fa20m1-2a': { correct:3 },
    'fa20m1-2b': { correct:2 },
    'fa20m1-2c': { correct:1 },
    'fa20m1-2d': { correct:2 },
    'fa20m1-3a': { correct:3 },
    'fa20m1-3b': { correct:0 },
    'fa20m1-3c': { correct:3 },
    'fa20m1-3d': { accepted:['ty = 3'] },
    'fa20m1-3e': { correct:[0,2] },
    'fa20m1-4a': { accepted:['min(observed, baseline)'] },
    'fa20m1-4b': { correct:5 },
    'fa20m1-4c': { accepted:['print(smoke(y))'] },
    'fa20m1-4d': { accepted:['smoke(y) > smoke(z)'] },
    'fa20m1-4e': { correct:9 },

    'fa21m1-1a': { accepted:['3'] },
    'fa21m1-1b': { accepted:['8'] },
    'fa21m1-1c': { accepted:['3'] },
    'fa21m1-1d': { accepted:['0'] },
    'fa21m1-1e': { accepted:['6\n5 None\n7\nNone None','6\\n5 None\\n7\\nNone None'] },
    'fa21m1-2a': { accepted:['3'] },
    'fa21m1-2b': { correct:3 },
    'fa21m1-2c': { correct:3 },
    'fa21m1-2d': { accepted:['2021'] },
    'fa21m1-2e': { accepted:['3'] },
    'fa21m1-3a-a': { accepted:['n'] },
    'fa21m1-3a-b': { accepted:['measure(n) < measure(apple)'] },
    'fa21m1-3a-c': { accepted:['apple = n'] },
    'fa21m1-3a-d': { correct:[1] },
    'fa21m1-3a-e': { correct:6 },
    'fa21m1-3b-a': { accepted:['select(k)'] },
    'fa21m1-3b-b': { correct:[0] },
    'fa21m1-3b-c': { correct:1 },
    'fa21m1-3b-d': { accepted:['return f'] },
    'fa21m1-3c-a': { accepted:['hail_tally'] },
    'fa21m1-3c-b': { accepted:['n'] },
    'fa21m1-3c-c': { accepted:['sum_some(lambda k: k % 2 == 1)','sum_some(lambda k: k % 2)'] },
    'fa21m1-3d-a': { accepted:['n == 2 and k == 1'] },
    'fa21m1-3d-b': { accepted:['next_hail(n) != k'] },
    'fa21m1-3d-c': { accepted:['hail(k)'] },
    'fa21m1-3d-d': { accepted:['check'] },

    'fa22m1-1a': { correct:1 },
    'fa22m1-1b': { correct:3 },
    'fa22m1-1c': { accepted:["Knock Knock\nWho's There?\nNone\nNone Who?",'Knock Knock\nWho’s There?\nNone\nNone Who?'] },
    'fa22m1-2a': { accepted:['2'] },
    'fa22m1-2b': { accepted:['1'] },
    'fa22m1-2c': { correct:2 },
    'fa22m1-2d': { correct:2 },
    'fa22m1-2e': { accepted:['func lambda(z) <line 17> [parent=Global]','func λ(z) <line 17> [parent=Global]'] },
    'fa22m1-2f': { accepted:['3'] },
    'fa22m1-2g': { correct:0 },
    'fa22m1-2h': { accepted:['1'] },
    'fa22m1-2i': { accepted:['10'] },
    'fa22m1-2j': { accepted:['Global max was reassigned to an integer','Global max was reassigned to 1','The name max was reassigned to an integer'] },
    'fa22m1-3a-a': { correct:0 },
    'fa22m1-3a-b': { accepted:['n % k == 0'] },
    'fa22m1-3a-c': { accepted:['total += k','total = total + k'] },
    'fa22m1-3a-d': { accepted:['total < n'] },
    'fa22m1-3b-a': { accepted:['classify(n+k) == "perfect"',"classify(n+k) == 'perfect'"] },
    'fa22m1-3b-b': { correct:4 },
    'fa22m1-3b-c': { accepted:['k > 0','classify(n-k) == "perfect"',"classify(n-k) == 'perfect'"] },
    'fa22m1-3b-d': { accepted:['k = -k + 1','k = k + 1'] },
    'fa22m1-4a': { correct:[3,5] },
    'fa22m1-4b': { accepted:['lambda x: 2 * x'] },
    'fa22m1-4c': { accepted:['funsquare(funsquare)'] },
    'fa22m1-5a': { correct:0 },
    'fa22m1-5b': { accepted:['lambda f: lambda: f() or f()'] },
    'fa22m1-5c': { correct:0 },

    'fa23m1-1a': { correct:4 },
    'fa23m1-1b': { correct:2 },
    'fa23m1-1c': { accepted:['6\nNone','6\\nNone'] },
    'fa23m1-1d': { accepted:['4 5'] },
    'fa23m1-2a': { correct:0 },
    'fa23m1-2b': { correct:3 },
    'fa23m1-2c': { correct:3 },
    'fa23m1-2d': { correct:1 },
    'fa23m1-2e': { correct:4 },
    'fa23m1-2f': { correct:2 },
    'fa23m1-2g': { correct:[3] },
    'fa23m1-3a-a': { correct:5 },
    'fa23m1-3a-b': { accepted:['q, q + 1'] },
    'fa23m1-3a-c': { accepted:['not is_prime(q)'] },
    'fa23m1-3b-a': { accepted:['is_prime(max(a, b))'] },
    'fa23m1-3b-b': { correct:1 },
    'fa23m1-3b-c': { accepted:['lambda a, b: (a+b)/2','lambda a, b: (a + b) / 2'] },
    'fa23m1-4a-a': { accepted:['t(d)','t(d)'] },
    'fa23m1-4a-b': { correct:0 },
    'fa23m1-4a-c': { correct:7 },
    'fa23m1-4a-d': { accepted:['n, keep = n * 10 + keep % 10, keep // 10'] },
    'fa23m1-4b-a': { accepted:['not t(n % 10)'] },
    'fa23m1-4b-b': { accepted:['return False'] },
    'fa23m1-4b-c': { correct:2 },
    'fa23m1-4b-d': { correct:0 },
    'fa23m1-4c-a': { accepted:[
      'every(lambda d: d % 2 == 0 or d > only(n, lambda d: d % 2 == 0) % 10)(n)',
      'every(lambda d: d > only(n, lambda d: d % 2 == 0) % 10)(only(n, lambda d: d % 2 == 1))'
    ] },
  };

  Object.assign(B.EXAMS, EXAMS);
  Object.assign(B.PROBLEMS, PROBLEMS);
  B.QUESTIONS.push(...QUESTIONS);
  Object.assign(B.ANSWER_KEY, ANSWER_KEY);
})();
