// Past CS 61A Spring Midterm 1 exams, transcribed from the official
// Spring 2021, Spring 2022, Spring 2023, and Spring 2024 exam and
// solution PDFs in mt1/exams and mt1/solutions. Republished with permission.
(function () {
  const B = window.CS61A_BANK;
  const code = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

  const EXAMS = {
    sp21m1: { id: 'sp21m1', label: 'Spring 2021 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    sp22m1: { id: 'sp22m1', label: 'Spring 2022 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    sp23m1: { id: 'sp23m1', label: 'Spring 2023 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
    sp24m1: { id: 'sp24m1', label: 'Spring 2024 Midterm 1', kind: 'mt1', url: 'https://cs61a.org/resources/', complete: true },
  };

  const QUESTIONS = [
    // Spring 2021
    { id: 'sp21m1-1a-a', problem: 'sp21m1-1a', label: '(a)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (a)?',
      choices: ['lambda a: a - 3', 'lambda a: rev(a, 3)(-1)', 'rev', 'yo_(rev)', 'yo_', 'rev(n, -3)', 'lambda a: yo_(rev)', '_yo'] },
    { id: 'sp21m1-1a-b', problem: 'sp21m1-1a', label: '(b)', points: 2, topics: ['env', 'fundamentals'], difficulty: 'hard', blank: 'b',
      type: 'multi_select', prompt: 'Which choices could fill blank (b)?',
      choices: ['y < 0', 'x <= 0', 'x == y', 'y <= 0', 'y == 0', 'x < 0'] },
    { id: 'sp21m1-1a-c', problem: 'sp21m1-1a', label: '(c)', points: 2, topics: ['env', 'fundamentals'], difficulty: 'hard', blank: 'c',
      type: 'multi_select', prompt: 'Which choices could fill blank (c)?',
      choices: ['x > 0', 'x == -y', 'y == -x', 'x == y', 'y > 0', 'x < 0 and y < 0'] },
    { id: 'sp21m1-1a-d', problem: 'sp21m1-1a', label: '(d)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (d)?',
      choices: ['x + y', 'lambda b: a**x + b**y', 'a*x + b*y', 'lambda b: a + b', 'x * y', 'lambda b: a*x * b*y', 'a**x + b**y', 'lambda b: a*x + b*y'] },
    { id: 'sp21m1-1a-e', problem: 'sp21m1-1a', label: '(e)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (e)?',
      choices: ['-4', '_yo', 'rev', '-2', 'yo_', '-3'] },
    { id: 'sp21m1-1a-f', problem: 'sp21m1-1a', label: '(f)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'f',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (f)?',
      choices: ['yo_', 'rev', 'lambda x: x', '_yo', 'lambda x: _yo(x)', 'flo'] },
    { id: 'sp21m1-1b-a', problem: 'sp21m1-1b', label: '(a)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (a)?',
      choices: ['lambda x: station + x - 3', 'lambda x: radio(station, 3)(-1)', 'radio', 'ga(radio)', 'ga', 'radio(station, -3)', 'lambda x: ga(gaa)', 'gaa'] },
    { id: 'sp21m1-1b-b', problem: 'sp21m1-1b', label: '(b)', points: 2, topics: ['env', 'fundamentals'], difficulty: 'hard', blank: 'b',
      type: 'multi_select', prompt: 'Which choices could fill blank (b)?',
      choices: ['cee < 0', 'dee <= 0', 'cee == dee', 'cee <= 0', 'cee == 0', 'dee < 0'] },
    { id: 'sp21m1-1b-c', problem: 'sp21m1-1b', label: '(c)', points: 2, topics: ['env', 'fundamentals'], difficulty: 'hard', blank: 'c',
      type: 'multi_select', prompt: 'Which choices could fill blank (c)?',
      choices: ['cee > 0', 'cee == -dee', 'dee == -cee', 'cee == dee', 'dee > 0', 'cee < 0 and dee < 0'] },
    { id: 'sp21m1-1b-d', problem: 'sp21m1-1b', label: '(d)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (d)?',
      choices: ['cee - dee', 'lambda y: x * cee - y * dee', 'cee * x - dee * x', 'lambda y: cee + y', 'cee * dee', 'lambda y: cee * x * dee * y', 'cee**x + dee**y', 'lambda y: x * cee + y * dee'] },
    { id: 'sp21m1-1b-e', problem: 'sp21m1-1b', label: '(e)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (e)?',
      choices: ['gaa(-2)', 'gaa', 'radio(ga)', '-2', 'ga', 'station'] },
    { id: 'sp21m1-1b-f', problem: 'sp21m1-1b', label: '(f)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'f',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (f)?',
      choices: ['ga', 'ga()', 'lambda n: n', 'gaa', 'gaa()', 'lambda n: gaa(n)'] },
    { id: 'sp21m1-1c-a', problem: 'sp21m1-1c', label: '(a)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (a)?',
      choices: ['lambda al: signal - al * 3', 'lambda al: bookbook(signal, 3)(al)', 'bookbook', 'yiip(bookbook)', 'yip', 'bookbook(-3, signal)', 'bookbook(signal + - 3)'] },
    { id: 'sp21m1-1c-b', problem: 'sp21m1-1c', label: '(b)', points: 2, topics: ['env', 'fundamentals'], difficulty: 'hard', blank: 'b',
      type: 'multi_select', prompt: 'Which choices could fill blank (b)?',
      choices: ['mup < 0', 'pet <= 0', 'mup == pet', 'mup <= 0', 'pet == 0', 'pet < 0'] },
    { id: 'sp21m1-1c-c', problem: 'sp21m1-1c', label: '(c)', points: 2, topics: ['env', 'fundamentals'], difficulty: 'hard', blank: 'c',
      type: 'multi_select', prompt: 'Which choices could fill blank (c)?',
      choices: ['mup > 0', 'mup == -pet', 'pet == -mup', 'mup == pet', 'pet > 0', 'mup <= 0 and pet <= 0'] },
    { id: 'sp21m1-1c-d', problem: 'sp21m1-1c', label: '(d)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (d)?',
      choices: ['al - fal**fal', 'lambda fal: mup**al + pet**fal', 'mup * al + pet * fal', 'lambda fal: mup + pet * fal', 'mup * pet', 'lambda fal: mup * al * pet * fal', 'mup**al + pet**al', 'lambda fal: al * mup + fal * pet'] },
    { id: 'sp21m1-1c-e', problem: 'sp21m1-1c', label: '(e)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (e)?',
      choices: ['yiip(2 * -1)', 'yiip', 'bookbook(yip)', '-2', 'yip', 'signal - 2'] },
    { id: 'sp21m1-1c-f', problem: 'sp21m1-1c', label: '(f)', points: 1, topics: ['env', 'hof'], difficulty: 'medium', blank: 'f',
      type: 'single_choice', mono: true, prompt: 'Which choice could fill blank (f)?',
      choices: ['yip', 'yip()', 'lambda y: y', 'yiip', 'yiip()', 'lambda y: yiip(y)', '-2'] },
    { id: 'sp21m1-2a', problem: 'sp21m1-2', label: '(a)', points: 1, topics: ['fundamentals'], difficulty: 'easy',
      type: 'single_choice', mono: true, prompt: 'Which docstring best describes `mystery`?',
      choices: ['Returns the average of all elements in L or returns zero if no elements exist.', 'Returns the average of elements in L with an odd index or returns zero if no such elements exist.', 'Returns the average of elements in L that are >= 0 or returns zero if no such elements exist.', 'Returns the average of positive elements in L or returns zero if no such elements exist.'] },
    { id: 'sp21m1-3a', problem: 'sp21m1-3', label: '(a)', points: 2, topics: ['fundamentals'], difficulty: 'medium',
      type: 'multi_select', prompt: 'Which calls are passing doctests based on the docstring?',
      choices: ['magic_weave(123, 456, 5)', 'magic_weave(234, 456, 5)', 'magic_weave(456, 567, 5)', 'magic_weave(0, 0, 5)', 'magic_weave(101, 202, 0)', 'magic_weave(567, 899, 10)'] },
    { id: 'sp21m1-4a-a', problem: 'sp21m1-4', label: '4(a)i', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a): define the domain wrapper.' },
    { id: 'sp21m1-4a-b', problem: 'sp21m1-4', label: '4(a)ii', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'b', type: 'code', prompt: 'Fill blank (b): check the restricted domain.' },
    { id: 'sp21m1-4a-c', problem: 'sp21m1-4', label: '4(a)iii', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'c', type: 'code', prompt: 'Fill blank (c): return negative infinity.' },
    { id: 'sp21m1-4a-d', problem: 'sp21m1-4', label: '4(a)iv', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'd', type: 'code', prompt: 'Fill blank (d): call f.' },
    { id: 'sp21m1-4b-a', problem: 'sp21m1-4', label: '4(b)i', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'e', type: 'code', prompt: 'Fill blank (a) in restrict_range.' },
    { id: 'sp21m1-4b-b', problem: 'sp21m1-4', label: '4(b)ii', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'f', type: 'code', prompt: 'Fill blank (b) in restrict_range.' },
    { id: 'sp21m1-4b-c', problem: 'sp21m1-4', label: '4(b)iii', points: 1, topics: ['hof'], difficulty: 'medium', blank: 'g', type: 'code', prompt: 'Fill blank (c) in restrict_range.' },
    { id: 'sp21m1-4b-d', problem: 'sp21m1-4', label: '4(b)iv', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'h', type: 'code', prompt: 'Fill blank (d) in restrict_range.' },
    { id: 'sp21m1-4b-e', problem: 'sp21m1-4', label: '4(b)v', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'i', type: 'code', prompt: 'Fill blank (e) in restrict_range.' },
    { id: 'sp21m1-4c', problem: 'sp21m1-4', label: '4(c)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'j', type: 'code', prompt: 'Implement restrict_both using restrict_domain and restrict_range.' },
    { id: 'sp21m1-5a', problem: 'sp21m1-5', label: '5(a)', points: 4, topics: ['fundamentals', 'hof', 'recursion'], difficulty: 'hard', type: 'code', prompt: 'Implement the iterative version of digit_replacer.' },
    { id: 'sp21m1-5b', problem: 'sp21m1-5', label: '5(b)', points: 4, topics: ['recursion', 'hof'], difficulty: 'hard', type: 'code', prompt: 'Implement the recursive version of digit_replacer.' },
    { id: 'sp21m1-6a', problem: 'sp21m1-6', label: '(a)', points: 1, topics: ['hof', 'env'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a).' },
    { id: 'sp21m1-6b', problem: 'sp21m1-6', label: '(b)', points: 1, topics: ['hof', 'env'], difficulty: 'easy', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp21m1-6c', problem: 'sp21m1-6', label: '(c)', points: 3, topics: ['hof'], difficulty: 'medium', blank: 'c', type: 'code', prompt: 'Fill the implementation blanks (c).' },
    { id: 'sp21m1-6d', problem: 'sp21m1-6', label: '(d)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'd', type: 'code', prompt: 'Fill blank (d).' },
    { id: 'sp21m1-7a', problem: 'sp21m1-7', label: '(a)', points: 1, topics: ['recursion', 'lists'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill the helper arguments.' },
    { id: 'sp21m1-7b', problem: 'sp21m1-7', label: '(b)', points: 3, topics: ['recursion', 'lists'], difficulty: 'hard', blank: 'b', type: 'code', prompt: 'Fill the helper implementation.' },
    { id: 'sp21m1-7c', problem: 'sp21m1-7', label: '(c)', points: 1, topics: ['recursion', 'lists'], difficulty: 'easy', blank: 'c', type: 'code', prompt: 'Fill the initial helper call.' },
    { id: 'sp21m1-8a', problem: 'sp21m1-8', label: '(a)', points: 1, topics: ['fundamentals'], difficulty: 'easy',
      type: 'short_answer', prompt: 'What is the nine-letter, two-word answer?' },

    // Spring 2022
    { id: 'sp22m1-1a', problem: 'sp22m1-1', label: '(a)', points: 2, topics: ['fundamentals'], difficulty: 'medium', type: 'short_answer', prompt: 'What is displayed by `dipping(0)`?' },
    { id: 'sp22m1-1b', problem: 'sp22m1-1', label: '(b)', points: 2, topics: ['fundamentals'], difficulty: 'medium', type: 'short_answer', prompt: 'What is displayed by `dipping(555)`?' },
    { id: 'sp22m1-1c', problem: 'sp22m1-1', label: '(c)', points: 1, topics: ['fundamentals'], difficulty: 'easy', type: 'short_answer', prompt: 'What is returned by `dipping(0)`?' },
    { id: 'sp22m1-1d', problem: 'sp22m1-1', label: '(d)', points: 1, topics: ['fundamentals'], difficulty: 'easy', type: 'short_answer', prompt: 'What is returned by `dipping(-666)`?' },
    { id: 'sp22m1-1e', problem: 'sp22m1-1', label: '(e)', points: 1, topics: ['fundamentals', 'hof'], difficulty: 'medium', type: 'code', prompt: 'Rewrite the body of `dipping` in one line.' },
    { id: 'sp22m1-2a', problem: 'sp22m1-2', label: '(a)', points: 1, topics: ['env'], difficulty: 'hard', blank: 'a', type: 'short_answer', prompt: 'Fill blank (a).' },
    { id: 'sp22m1-2b', problem: 'sp22m1-2', label: '(b)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'b', type: 'short_answer', prompt: 'Fill blank (b).' },
    { id: 'sp22m1-2c', problem: 'sp22m1-2', label: '(c)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'c', type: 'short_answer', prompt: 'Fill blank (c).' },
    { id: 'sp22m1-2d', problem: 'sp22m1-2', label: '(d)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'd', type: 'short_answer', prompt: 'Fill blank (d).' },
    { id: 'sp22m1-2e', problem: 'sp22m1-2', label: '(e)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'e', type: 'short_answer', prompt: 'Fill blank (e).' },
    { id: 'sp22m1-2f', problem: 'sp22m1-2', label: '(f)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'f', type: 'short_answer', prompt: 'Fill blank (f).' },
    { id: 'sp22m1-2g', problem: 'sp22m1-2', label: '(g)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'g', type: 'short_answer', prompt: 'Fill blank (g).' },
    { id: 'sp22m1-2h', problem: 'sp22m1-2', label: '(h)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'h', type: 'short_answer', prompt: 'Fill blank (h).' },
    { id: 'sp22m1-3a', problem: 'sp22m1-3', label: '(a)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a).' },
    { id: 'sp22m1-3b', problem: 'sp22m1-3', label: '(b)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp22m1-3c', problem: 'sp22m1-3', label: '(c)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'c', type: 'code', prompt: 'Fill blank (c).' },
    { id: 'sp22m1-3d', problem: 'sp22m1-3', label: '(d)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'd', type: 'code', prompt: 'Fill blank (d).' },
    { id: 'sp22m1-3e', problem: 'sp22m1-3', label: '(e)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'e', type: 'code', prompt: 'Fill blank (e).' },
    { id: 'sp22m1-3f', problem: 'sp22m1-3', label: '(f)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'f', type: 'code', prompt: 'Fill blank (f).' },
    { id: 'sp22m1-4a', problem: 'sp22m1-4', label: '(a)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a).' },
    { id: 'sp22m1-4b', problem: 'sp22m1-4', label: '(b)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp22m1-4c', problem: 'sp22m1-4', label: '(c)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'c', type: 'code', prompt: 'Fill blank (c).' },
    { id: 'sp22m1-4d', problem: 'sp22m1-4', label: '(d)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'd', type: 'code', prompt: 'Fill blank (d).' },
    { id: 'sp22m1-4e', problem: 'sp22m1-4', label: '(e)', points: 2, topics: ['hof'], difficulty: 'medium', type: 'code', prompt: 'Rewrite `forbid_digit` in one line.' },
    { id: 'sp22m1-5a', problem: 'sp22m1-5', label: '(a)', points: 1, topics: ['recursion'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a).' },
    { id: 'sp22m1-5b', problem: 'sp22m1-5', label: '(b)', points: 1, topics: ['recursion'], difficulty: 'easy', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp22m1-5c', problem: 'sp22m1-5', label: '(c)', points: 1, topics: ['recursion'], difficulty: 'medium', blank: 'c', type: 'code', prompt: 'Fill blank (c).' },
    { id: 'sp22m1-5d', problem: 'sp22m1-5', label: '(d)', points: 1, topics: ['recursion'], difficulty: 'medium', blank: 'd', type: 'code', prompt: 'Fill blank (d).' },
    { id: 'sp22m1-5e', problem: 'sp22m1-5', label: '(e)', points: 1, topics: ['recursion'], difficulty: 'medium', blank: 'e', type: 'code', prompt: 'Fill blank (e).' },
    { id: 'sp22m1-5f', problem: 'sp22m1-5', label: '(f)', points: 1, topics: ['recursion'], difficulty: 'easy', blank: 'f', type: 'code', prompt: 'Fill blank (f).' },
    { id: 'sp22m1-5g', problem: 'sp22m1-5', label: '(g)', points: 1, topics: ['recursion'], difficulty: 'hard', type: 'code', prompt: 'Write a call to `lava_hopper` that would loop forever.' },
    { id: 'sp22m1-6a', problem: 'sp22m1-6', label: '(a)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a).' },
    { id: 'sp22m1-6b', problem: 'sp22m1-6', label: '(b)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp22m1-6c', problem: 'sp22m1-6', label: '(c)', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'c', type: 'code', prompt: 'Fill blank (c).' },
    { id: 'sp22m1-6d', problem: 'sp22m1-6', label: '(d)', points: 1, topics: ['hof'], difficulty: 'medium', blank: 'd', type: 'code', prompt: 'Fill blank (d).' },
    { id: 'sp22m1-6e', problem: 'sp22m1-6', label: '(e)', points: 2, topics: ['hof'], difficulty: 'hard', type: 'code', prompt: 'Rewrite the inner `by` function body in one line.' },

    // Spring 2023
    { id: 'sp23m1-1a', problem: 'sp23m1-1', label: '(a)', points: 2, topics: ['fundamentals'], difficulty: 'easy', type: 'short_answer', prompt: 'What is displayed by `print(0, print(1), 2)`?' },
    { id: 'sp23m1-1b', problem: 'sp23m1-1', label: '(b)', points: 4, topics: ['fundamentals', 'env'], difficulty: 'medium', type: 'short_answer', prompt: 'What is displayed by `print(glob(e), glob(3), e)`?' },
    { id: 'sp23m1-1c', problem: 'sp23m1-1', label: '(c)', points: 2, topics: ['hof', 'fundamentals'], difficulty: 'medium', type: 'short_answer', prompt: 'What is returned by `mid(not \'swift\')`?' },
    { id: 'sp23m1-1d', problem: 'sp23m1-1', label: '(d)', points: 2, topics: ['hof'], difficulty: 'medium', type: 'short_answer', prompt: 'What is returned by `special(str, 10)`?' },
    { id: 'sp23m1-2a', problem: 'sp23m1-2', label: '(a)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Fill blank (a).', choices: ['func pow(...) [parent=Global]', 'func pow(...) [parent=f1]', 'func lambda <line 11>(x, y) [parent=Global]', 'func lambda <line 11>(x, y) [parent=f1]'] },
    { id: 'sp23m1-2b', problem: 'sp23m1-2', label: '(b)', points: 1, topics: ['env'], difficulty: 'easy', blank: 'b',
      type: 'single_choice', mono: true, prompt: 'Fill blank (b).', choices: ['f1', 'Global', 'square', 'None of these'] },
    { id: 'sp23m1-2c', problem: 'sp23m1-2', label: '(c)', points: 1, topics: ['env'], difficulty: 'easy', blank: 'c',
      type: 'single_choice', mono: true, prompt: 'Fill blank (c).', choices: ['0', '1', '2', 'None of these'] },
    { id: 'sp23m1-2d', problem: 'sp23m1-2', label: '(d)', points: 1, topics: ['env'], difficulty: 'easy', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Fill blank (d).', choices: ['f1', 'Global', 'square', 'None of these'] },
    { id: 'sp23m1-2e', problem: 'sp23m1-2', label: '(e)', points: 1, topics: ['env'], difficulty: 'easy', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Fill blank (e).', choices: ['0', '1', '2', '3', 'None of these'] },
    { id: 'sp23m1-2f', problem: 'sp23m1-2', label: '(f)', points: 1, topics: ['env'], difficulty: 'easy', blank: 'f',
      type: 'single_choice', mono: true, prompt: 'Fill blank (f).', choices: ['1', '2', '4', '8', 'None of these'] },
    { id: 'sp23m1-3a-a', problem: 'sp23m1-3', label: '3(a)i', points: 2, topics: ['recursion', 'fundamentals'], difficulty: 'medium', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Fill blank (a).', choices: ['t', 't - 1', '10 * t', '10 * (t - 1)', 'pow(10, t)', 'pow(10, t - 1)'] },
    { id: 'sp23m1-3a-b', problem: 'sp23m1-3', label: '3(a)ii', points: 2, topics: ['recursion'], difficulty: 'medium', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp23m1-3a-c', problem: 'sp23m1-3', label: '3(a)iii', points: 1, topics: ['recursion'], difficulty: 'easy', blank: 'c', type: 'code', prompt: 'Fill blank (c).' },
    { id: 'sp23m1-3a-d', problem: 'sp23m1-3', label: '3(a)iv', points: 2, topics: ['recursion'], difficulty: 'medium', blank: 'd', type: 'code', prompt: 'Fill blank (d).' },
    { id: 'sp23m1-3a-e', problem: 'sp23m1-3', label: '3(a)v', points: 1, topics: ['recursion'], difficulty: 'easy', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Fill blank (e).', choices: ['True', 'False', 'rest == n', 'rest != n'] },
    { id: 'sp23m1-3b-f', problem: 'sp23m1-3', label: '3(b)i', points: 3, topics: ['recursion'], difficulty: 'medium', blank: 'f', type: 'code', prompt: 'Fill blank (f).' },
    { id: 'sp23m1-3b-g', problem: 'sp23m1-3', label: '3(b)ii', points: 2, topics: ['recursion'], difficulty: 'medium', blank: 'g', type: 'code', prompt: 'Fill blank (g).' },
    { id: 'sp23m1-3b-h', problem: 'sp23m1-3', label: '3(b)iii', points: 1, topics: ['recursion'], difficulty: 'easy', blank: 'h',
      type: 'single_choice', mono: true, prompt: 'Fill blank (h).', choices: ['k = k + 1', 'n = n // 10', 'return False', 'return n'] },
    { id: 'sp23m1-4a-a', problem: 'sp23m1-4', label: '4(a)i', points: 2, topics: ['hof'], difficulty: 'easy', blank: 'a', type: 'code', prompt: 'Fill blank (a).' },
    { id: 'sp23m1-4a-b', problem: 'sp23m1-4', label: '4(a)ii', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'b',
      type: 'single_choice', mono: true, prompt: 'Fill blank (b).', choices: ['rest > 5', 'rest >= 5', 'ones > 5', 'ones >= 5', 'y > 5', 'y >= 5'] },
    { id: 'sp23m1-4a-c', problem: 'sp23m1-4', label: '4(a)iii', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'c',
      type: 'single_choice', mono: true, prompt: 'Fill blank (c).', choices: ['rest + ones', 'rest * 10 + ones', 'rest // 10', 'rest % 10', 'rest + 1'] },
    { id: 'sp23m1-4a-d', problem: 'sp23m1-4', label: '4(a)iv', points: 1, topics: ['hof'], difficulty: 'easy', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Fill blank (d).', choices: ['rest', 'rest * 10', 'rest + ones', 'rest * 10 + ones', 'rest + round(ones)', 'rest * 10 + round(ones)', 'round(rest + ones)', 'round(rest * 10 + ones)'] },
    { id: 'sp23m1-4b-e', problem: 'sp23m1-4', label: '4(b)i', points: 2, topics: ['hof'], difficulty: 'medium', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Fill blank (e).', choices: ['f', 'f(n)', 'n', 'n * n', 'lambda n: n', 'lambda n: f(n)', 'lambda n: n * n', '(lambda n: n * n)(n)'] },
    { id: 'sp23m1-4b-f', problem: 'sp23m1-4', label: '4(b)ii', points: 3, topics: ['hof'], difficulty: 'medium', blank: 'f', type: 'code', prompt: 'Fill blank (f).' },
    { id: 'sp23m1-4c-g', problem: 'sp23m1-4', label: '4(c)', points: 0, topics: ['hof'], difficulty: 'hard', blank: 'g', type: 'code', prompt: 'Implement nearest_hundred using nearest_ten.' },

    // Spring 2024
    { id: 'sp24m1-1a', problem: 'sp24m1-1', label: '(a)', points: 6, topics: ['fundamentals', 'env', 'hof'], difficulty: 'hard',
      type: 'multi_select', prompt: 'Which lines are displayed after `choose(one + one)`?',
      choices: ['A', 'B', 'C', 'D', 'E', 'None', 'None of the above'] },
    { id: 'sp24m1-1b', problem: 'sp24m1-1', label: '(b)', points: 2, topics: ['env', 'hof', 'nonlocal'], difficulty: 'hard',
      type: 'single_choice', mono: true, prompt: 'What is displayed by `which()()`?',
      choices: ['2', '3', '4', '5', 'A function', 'An error occurs before anything is displayed'] },
    { id: 'sp24m1-2a', problem: 'sp24m1-2', label: '(a)', points: 2, topics: ['env', 'hof'], difficulty: 'hard', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Fill blank (a).', choices: ['-1', '1', '-10', 'func lambda(n) [parent = Global]', 'func lambda(k) [parent = Global]', 'func lambda(n) [parent = f1]', 'func lambda(k) [parent = f1]'] },
    { id: 'sp24m1-2b', problem: 'sp24m1-2', label: '(b)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'b',
      type: 'single_choice', mono: true, prompt: 'Fill blank (b).', choices: ['-1', '2', '3', '10'] },
    { id: 'sp24m1-2c', problem: 'sp24m1-2', label: '(c)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'c',
      type: 'single_choice', mono: true, prompt: 'Fill blank (c).', choices: ['-3', '-2', '20', '30', 'None'] },
    { id: 'sp24m1-2d', problem: 'sp24m1-2', label: '(d)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Fill blank (d).', choices: ['-1', '2', '3', '10'] },
    { id: 'sp24m1-2e', problem: 'sp24m1-2', label: '(e)', points: 1, topics: ['env'], difficulty: 'medium', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Fill blank (e).', choices: ['Global', 'f1', 'f2', 'f3'] },
    { id: 'sp24m1-2f', problem: 'sp24m1-2', label: '(f)', points: 2, topics: ['env'], difficulty: 'medium',
      type: 'single_choice', mono: true, prompt: 'What is printed on line 6?', choices: ['-3', '-2', '20', '30', 'None'] },
    { id: 'sp24m1-3a', problem: 'sp24m1-3', label: '(a)', points: 2, topics: ['fundamentals', 'efficiency'], difficulty: 'medium', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Fill blank (a).', choices: ['gap', 'gap != 0', 'gap > 0', 'gap >= 0'] },
    { id: 'sp24m1-3b', problem: 'sp24m1-3', label: '(b)', points: 2, topics: ['fundamentals'], difficulty: 'medium', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp24m1-3c', problem: 'sp24m1-3', label: '(c)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'c',
      type: 'single_choice', mono: true, prompt: 'Fill blank (c).', choices: ['round(x)', 'x % 10', 'x == round(x)', 'x == x % 10'] },
    { id: 'sp24m1-3d', problem: 'sp24m1-3', label: '(d)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Fill blank (d).', choices: ['n', 'k', 'gap', 'True'] },
    { id: 'sp24m1-3e', problem: 'sp24m1-3', label: '(e)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Fill blank (e).', choices: ['n = n - 1', 'n = k - 1', 'n = n - k', 'gap = gap - 1', 'gap = k - 1', 'k = k - 1'] },
    { id: 'sp24m1-3f', problem: 'sp24m1-3', label: '(f)', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'f',
      type: 'single_choice', mono: true, prompt: 'Fill blank (f).', choices: ['n = n - 1', 'n = k - 1', 'n = n - k', 'gap = gap - 1', 'gap = k - 1', 'k = k - 1'] },
    { id: 'sp24m1-4a-a', problem: 'sp24m1-4', label: '4(a)i', points: 2, topics: ['fundamentals'], difficulty: 'easy', blank: 'a',
      type: 'single_choice', mono: true, prompt: 'Fill blank (a).', choices: ['d < 1 and d > 6', 'd < 1 or d > 6', 'n < 1 and n > 6', 'n < 1 or n > 6', 'min(n) < 1 and max(n) > 6', 'min(n) < 1 or max(n) > 6'] },
    { id: 'sp24m1-4a-b', problem: 'sp24m1-4', label: '4(a)ii', points: 2, topics: ['fundamentals'], difficulty: 'medium', blank: 'b', type: 'code', prompt: 'Fill blank (b).' },
    { id: 'sp24m1-4a-c', problem: 'sp24m1-4', label: '4(a)iii', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'c',
      type: 'single_choice', mono: true, prompt: 'Fill blank (c).', choices: ['d = n % 10', 'd = (n // 10) % 10', 'result = False', 'return False'] },
    { id: 'sp24m1-4a-d', problem: 'sp24m1-4', label: '4(a)iv', points: 1, topics: ['fundamentals'], difficulty: 'easy', blank: 'd',
      type: 'single_choice', mono: true, prompt: 'Fill blank (d).', choices: ['True', 'result', 'd == n', 'd == n % 10'] },
    { id: 'sp24m1-4a-e', problem: 'sp24m1-4', label: '4(a)v', points: 2, topics: ['fundamentals'], difficulty: 'medium', blank: 'e',
      type: 'single_choice', mono: true, prompt: 'Fill the blank in `changes`.', choices: ['n != n % 100', 'n != n // 10', 'n != (n // 10) % 10', 'n != (n // 10) % 100', 'n % 10 != n % 100', 'n % 10 != n // 10', 'n % 10 != (n // 10) % 10', 'n % 10 != (n // 10) % 100'] },
    { id: 'sp24m1-4b', problem: 'sp24m1-4', label: '4(b)', points: 2, topics: ['hof', 'fundamentals'], difficulty: 'medium', blank: 'f', type: 'code', prompt: 'Fill the blank in `count_if`.' },
    { id: 'sp24m1-4c', problem: 'sp24m1-4', label: '4(c)', points: 2, topics: ['hof'], difficulty: 'medium', blank: 'g',
      type: 'single_choice', mono: true, prompt: 'Fill `count_at_least(k)`.', choices: ['lambda: n % 10 >= k', 'lambda: n >= k', 'lambda: d >= k', 'lambda: d >= n % 10', 'lambda d: n % 10 >= k', 'lambda d: n >= k', 'lambda d: d >= k', 'lambda d: d >= n % 10', 'lambda d: lambda k: n % 10 >= k', 'lambda d: lambda k: n >= k', 'lambda d: lambda k: d >= k', 'lambda d: lambda k: d >= n % 10'] },
    { id: 'sp24m1-4d', problem: 'sp24m1-4', label: '4(d)', points: 4, topics: ['hof'], difficulty: 'medium', blank: 'h', type: 'code', prompt: 'Implement `times(k, n, d)` using `count_if`.' },
    { id: 'sp24m1-4e', problem: 'sp24m1-4', label: '4(e) A+', points: 0, topics: ['hof', 'fundamentals'], difficulty: 'hard', blank: 'i', type: 'code', prompt: 'Fill the A+ blank for `streak` using `count_if`. You may not use else or * or **.' },
  ];

  const ANSWER_KEY = {
    // Spring 2021
    'sp21m1-1a-a': { correct: 5 },
    'sp21m1-1a-b': { correct: [0, 1, 3, 5] },
    'sp21m1-1a-c': { correct: [3, 5] },
    'sp21m1-1a-d': { correct: 7 },
    'sp21m1-1a-e': { correct: 3 },
    'sp21m1-1a-f': { correct: 3 },
    'sp21m1-1b-a': { correct: 5 },
    'sp21m1-1b-b': { correct: [0, 1, 3, 5] },
    'sp21m1-1b-c': { correct: [3, 5] },
    'sp21m1-1b-d': { correct: 1 },
    'sp21m1-1b-e': { correct: 3 },
    'sp21m1-1b-f': { correct: 3 },
    'sp21m1-1c-a': { correct: 5 },
    'sp21m1-1c-b': { correct: [0, 1, 3, 5] },
    'sp21m1-1c-c': { correct: [3, 5] },
    'sp21m1-1c-d': { correct: 7 },
    'sp21m1-1c-e': { correct: 3 },
    'sp21m1-1c-f': { correct: 0 },
    'sp21m1-2a': { correct: 3 },
    'sp21m1-3a': { correct: [2] },
    'sp21m1-4a-a': { accepted: ['def wrapper_method_name(n):'] },
    'sp21m1-4a-b': { accepted: ['if n < low_d or n > high_d:', 'if not low_d <= n <= high_d:', 'if n < low_d or high_d < n:'] },
    'sp21m1-4a-c': { accepted: ['return float("-inf")', 'return float(“-inf”)'] },
    'sp21m1-4a-d': { accepted: ['return f(n)'] },
    'sp21m1-4b-a': { accepted: ['def wrapper_method_name(n):'] },
    'sp21m1-4b-b': { accepted: ['result = f(n)'] },
    'sp21m1-4b-c': { accepted: ['if result < low_r or result > high_r:', 'if not low_r <= result <= high_r:', 'if result < low_r or high_r < result:'] },
    'sp21m1-4b-d': { accepted: ['return float("-inf")', 'return float(“-inf”)'] },
    'sp21m1-4b-e': { accepted: ['return result'] },
    'sp21m1-4c': { accepted: ['return restrict_range(restrict_domain(f, low_d, high_d), low_r, high_r)'] },
    'sp21m1-5a': { accepted: ['def digit_replacer(predicate, transformer):\n    def func(n):\n        new_number = 0\n        power_of_ten = 0\n        while n > 0:\n            digit = n % 10\n            if predicate(digit):\n                digit = transformer(digit)\n            new_number += digit * 10**power_of_ten\n            power_of_ten += 1\n            n = n // 10\n        return new_number\n    return func'] },
    'sp21m1-5b': { accepted: ['def digit_replacer(predicate, transformer):\n    def func(n):\n        if n == 0:\n            return 0\n        digit = n % 10\n        if predicate(digit):\n            digit = transformer(digit)\n        return func(n // 10) * 10 + digit\n    return func'] },
    'sp21m1-6a': { accepted: ['two_ago, one_ago'] },
    'sp21m1-6b': { accepted: ['input'] },
    'sp21m1-6c': { accepted: ['if condition(two_ago, one_ago, input):\n            print(result(two_ago, one_ago, input))\n        else:\n            print("No run!")\n        return f(one_ago, input)'] },
    'sp21m1-6d': { accepted: ['-1, -1'] },
    'sp21m1-7a': { accepted: ['total_needed, curr_i'] },
    'sp21m1-7b': { accepted: ['if total_needed == 0:\n            return 1\n        if total_needed < 0:\n            return 0\n        if len(cup_sizes) <= curr_i:\n            return 0\n        without_cup = helper_method_name(total_needed, curr_i + 1)\n        with_cup = helper_method_name(total_needed - cup_sizes[curr_i], curr_i)\n        return without_cup + with_cup', 'if total_needed == 0:\n            return 1\n        if total_needed < 0:\n            return 0\n        if len(cup_sizes) <= curr_i:\n            return 0\n        without_cup = helper(total_needed, curr_i + 1)\n        with_cup = helper(total_needed - cup_sizes[curr_i], curr_i)\n        return without_cup + with_cup'] },
    'sp21m1-7c': { accepted: ['total_needed, 0'] },
    'sp21m1-8a': { accepted: ['High Ranks', 'high ranks'] },

    // Spring 2022
    'sp22m1-1a': { accepted: ['you dip\n0\nwe dip'] },
    'sp22m1-1b': { accepted: ['you dip\n555\n555'] },
    'sp22m1-1c': { accepted: ['None'] },
    'sp22m1-1d': { accepted: ['-666'] },
    'sp22m1-1e': { accepted: ['return print("i dip") if print("you dip") else (print(dots) or dots or print("we dip"))'] },
    'sp22m1-2a': { accepted: ['930'] },
    'sp22m1-2b': { accepted: ['30'] },
    'sp22m1-2c': { accepted: ['30'] },
    'sp22m1-2d': { accepted: ['900'] },
    'sp22m1-2e': { accepted: ['931'] },
    'sp22m1-2f': { accepted: ['38'] },
    'sp22m1-2g': { accepted: ['68'] },
    'sp22m1-2h': { accepted: ['f4'] },
    'sp22m1-3a': { accepted: ['1'] },
    'sp22m1-3b': { accepted: ['while octal > 0'] },
    'sp22m1-3c': { accepted: ['octal % 10'] },
    'sp22m1-3d': { accepted: ['decimal + (curr_digit * curr_place)', 'decimal + curr_digit * curr_place'] },
    'sp22m1-3e': { accepted: ['curr_place * 8'] },
    'sp22m1-3f': { accepted: ['octal // 10'] },
    'sp22m1-4a': { accepted: ['n % 10 == forbidden'] },
    'sp22m1-4b': { accepted: ['return f(n // 10)'] },
    'sp22m1-4c': { accepted: ['return f(n)'] },
    'sp22m1-4d': { accepted: ['return forbid_wrapper'] },
    'sp22m1-4e': { accepted: ['return lambda n: f(n//10) if n % 10 == forbidden else f(n)', 'return lambda n: f(n // 10) if n % 10 == forbidden else f(n)'] },
    'sp22m1-5a': { accepted: ['is_lava(start_number) or is_lava(goal_number)'] },
    'sp22m1-5b': { accepted: ['start_number < goal_number'] },
    'sp22m1-5c': { accepted: ['while is_lava(start_number)'] },
    'sp22m1-5d': { accepted: ['start_number -= 1'] },
    'sp22m1-5e': { accepted: ['next_hop(start_number)'] },
    'sp22m1-5f': { accepted: ['num_hops += 1'] },
    'sp22m1-5g': { accepted: ['lava_hopper(1, 8, lambda x: x + 1, lambda x: x == 6)'] },
    'sp22m1-6a': { accepted: ['order_meal(item_price, item_quantity, ordered_at)'] },
    'sp22m1-6b': { accepted: ['print(result)'] },
    'sp22m1-6c': { accepted: ['if result != "Wait!"', 'if result != \'Wait!\''] },
    'sp22m1-6d': { accepted: ['lambda item_quantity: lambda ordered_at: print(order_meal(item_price*0.50, item_quantity, ordered_at))', 'lambda item_quantity: lambda ordered_at: print(order_meal(item_price * 0.50, item_quantity, ordered_at))'] },
    'sp22m1-6e': { accepted: ['print(order_meal(item_price, item_quantity, ordered_at)) or (lambda q: lambda h: print(order_meal(item_price*0.50, q, h)) if order_meal(item_price, item_quantity, ordered_at) != "Wait!" else None)'] },

    // Spring 2023
    'sp23m1-1a': { accepted: ['1\n0 None 2'] },
    'sp23m1-1b': { accepted: ['40\n3\n41 4 40'] },
    'sp23m1-1c': { accepted: ['8\n7'] },
    'sp23m1-1d': { accepted: ['1010', '‘1010’', '“1010”'] },
    'sp23m1-2a': { correct: 2 },
    'sp23m1-2b': { correct: 0 },
    'sp23m1-2c': { correct: 0 },
    'sp23m1-2d': { correct: 1 },
    'sp23m1-2e': { correct: 1 },
    'sp23m1-2f': { correct: 3 },
    'sp23m1-3a-a': { correct: 5 },
    'sp23m1-3a-b': { accepted: ['n % pow(10, t)'] },
    'sp23m1-3a-c': { accepted: ['return False'] },
    'sp23m1-3a-d': { accepted: ['rest = rest // pow(10, t)'] },
    'sp23m1-3a-e': { correct: 0 },
    'sp23m1-3b-f': { accepted: ['repeating(k, n)'] },
    'sp23m1-3b-g': { accepted: ['n % pow(10, k)'] },
    'sp23m1-3b-h': { correct: 0 },
    'sp23m1-4a-a': { accepted: ['f(n)'] },
    'sp23m1-4a-b': { correct: 3 },
    'sp23m1-4a-c': { correct: 4 },
    'sp23m1-4a-d': { correct: 1 },
    'sp23m1-4b-e': { correct: 1 },
    'sp23m1-4b-f': { accepted: ['nearest_ten(f)(n)'] },
    'sp23m1-4c-g': { accepted: ['lambda n: nearest_ten(lambda y: f(y) // 10)(n) * 10', 'lambda n: nearest_ten(lambda y: y // 10)(f(n)) * 10', 'lambda n: nearest_ten(lambda y: y)(f(n) // 10) * 10'] },

    // Spring 2024
    'sp24m1-1a': { correct: [0, 1, 4] },
    'sp24m1-1b': { correct: 2 },
    'sp24m1-2a': { correct: 6 },
    'sp24m1-2b': { correct: 0 },
    'sp24m1-2c': { correct: 1 },
    'sp24m1-2d': { correct: 3 },
    'sp24m1-2e': { correct: 1 },
    'sp24m1-2f': { correct: 1 },
    'sp24m1-3a': { correct: 3 },
    'sp24m1-3b': { accepted: ['solve(gap, n)'] },
    'sp24m1-3c': { correct: 2 },
    'sp24m1-3d': { correct: 0 },
    'sp24m1-3e': { correct: 3 },
    'sp24m1-3f': { correct: 0 },
    'sp24m1-4a-a': { correct: 1 },
    'sp24m1-4a-b': { accepted: ['d != n % 10'] },
    'sp24m1-4a-c': { correct: 3 },
    'sp24m1-4a-d': { correct: 0 },
    'sp24m1-4a-e': { correct: 6 },
    'sp24m1-4b': { accepted: ['f(n % 10)'] },
    'sp24m1-4c': { correct: 6 },
    'sp24m1-4d': { accepted: ['k == count_if(lambda i: i == d)(n)'] },
    'sp24m1-4e': { accepted: ['count_if(lambda d: True)(n) == count_if(lambda d: d > 0 and d < 7 and d == n % 10)(n)', 'count_if(lambda d: True)(n) == count_if(lambda d: d > 0 and d < 7 and d == n % 10)(n)', 'count_if(lambda d: d == n % 10)(n) == count_if(lambda d: d > 0 and d < 7)(n)'] },
  };

  const PROBLEMS = {
    'sp21m1-1a': {
      exam: 'sp21m1', number: '1(a)', title: 'Flow that Yo-Yo', points: 8,
      intro: 'The following environment diagram was generated by a program. Fill in blanks (a)-(f) in the code below so the execution matches the diagram. You may answer the blanks in any order.',
      illustration: { src: 'assets/sp21-mt1-q1a.png', width: 564, height: 745, alt: 'From the exam: an environment diagram for Flow that Yo-Yo. The Global frame binds yo_ to func yo_(n, rev) [parent=Global], _yo to func _yo(x, y) [parent=Global], and flo to -16. Frame f1: yo_ [parent=Global] binds n to -2, rev to func lambda(a) [parent=f2], and has an empty Return value. Frame f2: _yo [parent=Global] binds x and y to -2, and has an empty Return value. Frame f3 is a lambda frame with a=3 and a Return value. Frame f4 is a lambda frame with b=5 and Return value -16.' },
      code: code(`
def yo_(n, rev):
    if n < 0:
        return ⟦a⟧
    elif n == 0:
        return float("inf")
    return n * -2

def _yo(x, y):
    if ⟦b⟧:
        y += 1
    if ⟦c⟧:
        return lambda a: ⟦d⟧
    return lambda a: lambda b: a + b

flo = yo_(⟦e⟧, ⟦f⟧)(3)(5)`),
    },
    'sp21m1-1b': {
      exam: 'sp21m1', number: '1(b)', title: 'Radio Ga-Ga', points: 8,
      intro: 'The following environment diagram was generated by a program. Fill in blanks (a)-(f) in the code below so the execution matches the diagram. You may answer the blanks in any order.',
      illustration: { src: 'assets/sp21-mt1-q1b.png', width: 564, height: 745, alt: 'From the exam: an environment diagram for Radio Ga-Ga. The Global frame binds ga to func ga(station, radio) [parent=Global], gaa to func gaa(cee, dee) [parent=Global], and queen to 4. Frame f1: ga [parent=Global] binds station=-2 and radio to the Radio Ga-Ga callback, with an empty Return value. Frame f2: gaa [parent=Global] binds cee=-2 and dee=-2, with an empty Return value. Frame f3 is lambda x and frame f4 is lambda y.' },
      code: code(`
def ga(station, radio):
    if station < 0:
        return ⟦a⟧
    elif station == 0:
        return float("inf")
    return station * -98

def gaa(cee, dee):
    if ⟦b⟧:
        dee += 1
    if ⟦c⟧:
        return lambda x: ⟦d⟧
    return lambda x: lambda y: x * y

queen = ga(⟦e⟧, ⟦f⟧)(3)(5)`),
    },
    'sp21m1-1c': {
      exam: 'sp21m1', number: '1(c)', title: 'YipYip Book', points: 8,
      intro: 'The following environment diagram was generated by a program. Fill in blanks (a)-(f) in the code below so the execution matches the diagram. You may answer the blanks in any order.',
      illustration: { src: 'assets/sp21-mt1-q1c.png', width: 564, height: 745, alt: 'From the exam: an environment diagram for YipYip Book. The Global frame binds yiip to func yiip(signal, bookbook) [parent=Global], yip to func yip(mup, pet) [parent=Global], and yuiop to -40. Frame f1: yiip [parent=Global] binds signal=-2 and bookbook to the YipYip callback, with an empty Return value. Frame f2: yip [parent=Global] binds mup=-2 and pet=-2, with an empty Return value. Frame f3 is lambda al and frame f4 is lambda fal.' },
      code: code(`
def yiip(signal, bookbook):
    if signal < 0:
        return ⟦a⟧
    elif signal == 0:
        return float("inf")
    return signal * -98

def yip(mup, pet):
    if ⟦b⟧:
        mup += 1
    if ⟦c⟧:
        return lambda al: ⟦d⟧
    return lambda al: lambda fal: al - fal

yuiop = yiip(⟦e⟧, ⟦f⟧)(3)(5)`),
    },
    'sp21m1-2': { exam: 'sp21m1', number: '2', title: 'The Case of the Missing Docstring', points: 1,
      intro: 'Choose the docstring that best describes `mystery`.',
      code: code(`
def mystery(l):
    s = 0
    t = 0
    for item in l:
        if item > 0:
            s += item
            t += 1
    if t == 0:
        return 0
    return s/t`),
    },
    'sp21m1-3': { exam: 'sp21m1', number: '3', title: 'Magical Test Weaver', points: 2,
      intro: 'Assuming `a` and `b` are positive integers with the same number of base-10 digits and `c` is a positive integer less than 10, return the number formed by interleaving alternating digits of `a` and `b` only at positions where both digits are at least `c`. Return 0 if there are no such positions.',
      code: code('def magic_weave(a, b, c):\n    ...'),
    },
    'sp21m1-4': { exam: 'sp21m1', number: '4', title: 'Domain On the Range', points: 10,
      intro: 'Implement `restrict_domain`, `restrict_range`, and `restrict_both` with the blanks below.',
      code: code(`
def restrict_domain(f, low_d, high_d):
    ⟦a⟧
    ⟦b⟧
    ⟦c⟧
    ⟦d⟧
    return wrapper_method_name

def restrict_range(f, low_r, high_r):
    ⟦e⟧
    ⟦f⟧
    ⟦g⟧
    ⟦h⟧
    ⟦i⟧
    return wrapper_method_name

def restrict_both(f, low_d, high_d, low_r, high_r):
    ⟦j⟧`) ,
    },
    'sp21m1-5': { exam: 'sp21m1', number: '5', title: 'Digit replacer', points: 8,
      intro: 'Implement `digit_replacer(predicate, transformer)` twice: once iteratively and once recursively. The returned function replaces each digit for which `predicate` is true with `transformer(digit)`.',
      code: code(`
def digit_replacer(predicate, transformer):
    # Iterative implementation
    ...

def digit_replacer(predicate, transformer):
    # Recursive implementation
    ...`),
    },
    'sp21m1-6': { exam: 'sp21m1', number: '6', title: 'Run checker', points: 6,
      intro: 'Implement `run_checker(condition, result)`, a chain function. For the first call, missing previous arguments are -1.',
      code: code(`
def run_checker(condition, result):
    def f(⟦a⟧):
        def g(⟦b⟧):
            ⟦c⟧
            return g
        return f(⟦d⟧)
    return f(-1, -1)`),
    },
    'sp21m1-7': { exam: 'sp21m1', number: '7', title: 'Measure Twice, Cup Once', points: 5,
      intro: 'Implement `measure_methods`; `cup_sizes` is sorted from smallest to largest and contains powers of 2.',
      code: code(`
def measure_methods(total_needed, cup_sizes):
    def helper_method_name(⟦a⟧):
        ⟦b⟧
    return helper_method_name(⟦c⟧)`),
    },
    'sp21m1-8': { exam: 'sp21m1', number: '8', title: 'Extra Point', points: 1,
      intro: 'A nine-letter phrase with two words: “Baked Century”.' },

    'sp22m1-1': { exam: 'sp22m1', number: '1', title: 'What Would Python Dip?', points: 7,
      intro: 'Assume `dipping` has been executed.',
      code: code(`
def dipping(dots):
    if print("you dip"):
        return print("i dip")
    else:
        return print(dots) or dots or print("we dip")`) },
    'sp22m1-2': { exam: 'sp22m1', number: '2', title: 'Ring My Bell Tower', points: 8,
      intro: 'The following code was used to generate the environment diagram below. Complete the final state of the environment diagram, then answer labeled blanks (a)-(h). Line numbers have been omitted intentionally.',
      illustration: { src: 'assets/sp22-mt1-q2.png', width: 589, height: 841, alt: 'From the exam: the final environment diagram for Ring My Bell Tower. The Global frame binds floor=30, bell to a function, tower to a function, and my to a function. Frame f1 is bell [parent=Global], frame f2 is lambda x [parent=f1], frame f3 is tower [parent=Global], frame f4 is lambda steps [parent=f1], with labeled blanks (a)-(h). The code beside the diagram is shown as floor=30, bell(tower, ring), tower(steps), and the calls my=bell(...) and my(38).' },
      code: code(`
floor = 30
def bell(tower, ring):
    ring += tower(ring)(floor)
    def tower(steps):
        return lambda steps: floor + steps
    return tower(ring+1)
my = bell(lambda x: lambda y: x * y, floor)
my(38)`),
    },
    'sp22m1-3': { exam: 'sp22m1', number: '3', title: 'Doctor Octalpus, Reborn', points: 6,
      intro: 'Convert a positive octal number to decimal.',
      code: code(`
def convert_to_decimal(octal):
    decimal = 0
    curr_place = ⟦a⟧
    ⟦b⟧:
        curr_digit = ⟦c⟧
        decimal = ⟦d⟧
        curr_place = ⟦e⟧
        octal = ⟦f⟧
    return decimal`) },
    'sp22m1-4': { exam: 'sp22m1', number: '4', title: 'Forbidden Digits', points: 6,
      intro: 'Implement `forbid_digit` and then give a one-line version.',
      code: code(`
def forbid_digit(f, forbidden):
    def forbid_wrapper(n):
        if ⟦a⟧:
            ⟦b⟧
        else:
            ⟦c⟧
    ⟦d⟧`) },
    'sp22m1-5': { exam: 'sp22m1', number: '5', title: 'The Floor is Lava', points: 7,
      intro: 'Hops count only successful hops, not backward steps used to avoid lava.',
      code: code(`
def lava_hopper(start_number, goal_number, next_hop, is_lava):
    if ⟦a⟧:
        return 'No lava allowed there!'
    num_hops = 0
    while ⟦b⟧:
        ⟦c⟧:
            ⟦d⟧
        start_number = ⟦e⟧
        ⟦f⟧
    return num_hops`) },
    'sp22m1-6': { exam: 'sp22m1', number: '6', title: 'Curry Up Now', points: 6,
      intro: 'Implement the curried `curry_up_now` function. A successful order should return a 50%-discount reordering curried function.',
      code: code(`
def curry_up_now(item_price):
    def order_quantity(item_quantity):
        def by(ordered_at):
            result = ⟦a⟧
            ⟦b⟧
            if ⟦c⟧:
                return ⟦d⟧
        return by
    return order_quantity`) },
    'sp23m1-1': { exam: 'sp23m1', number: '1', title: 'What Would Python Display?', points: 10,
      intro: 'Write each output. Include lines printed before an error.',
      code: code(`
e = 40
def glob(e):
    print(e)
    e = e + 1
    return e
def mid(nights):
    days = 7
    if days or nights:
        days, nights = (days and days + 1), (nights or days)
        print(days)
    return nights
def special(f, x):
    return f(x) + f(x)`) },
    'sp23m1-2': { exam: 'sp23m1', number: '2', title: 'Square the Square', points: 6,
      intro: 'Complete the environment diagram and answer the labeled blanks.',
      code: code(`
def square(pow):
    y = 2
    def square(x):
        pow(x, y)
    return square
def is_it(square):
    y = 0
    square(2)
is_it(square(lambda x, y: pow(x, y+1)))`) },
    'sp23m1-3': { exam: 'sp23m1', number: '3', title: 'On Repeat', points: 14,
      intro: 'Implement `repeating` and `digits` without `str`, `repr`, `[` or `]`, or `for`.',
      code: code(`
def repeating(t, n):
    if ⟦a⟧:
        return False
    rest = n
    while rest:
        if rest % pow(10, t) != ⟦b⟧:
            ⟦c⟧
        ⟦d⟧
    return ⟦e⟧

def digits(n):
    k = 1
    while True:
        if ⟦f⟧:
            return ⟦g⟧
        ⟦h⟧`) },
    'sp23m1-4': { exam: 'sp23m1', number: '4', title: 'Perfect Ten', points: 10,
      intro: 'Round non-negative function outputs to the nearest multiple of 10 or 100 and compute absolute distance.',
      code: code(`
def nearest_ten(f):
    def g(n):
        y = ⟦a⟧
        rest, ones = y // 10, y % 10
        if ⟦b⟧:
            rest = ⟦c⟧
        return ⟦d⟧
    return g

def distance(f, n):
    return abs(⟦e⟧ - ⟦f⟧)

def nearest_hundred(f):
    return ⟦g⟧`) },
    'sp24m1-1': { exam: 'sp24m1', number: '1', title: 'What Would Python Display?', points: 8,
      intro: 'Assume the following code has been executed.',
      code: code(`
one = 1
def choose(one):
    if big(one):
        print('A')
    if huge(one):
        print('B')
    elif big(one) or huge(one):
        print('C')
    if big(one) or print('D'):
        print('E')
    else:
        print('F')
big = lambda x: x >= one
huge = lambda x: x > one
def which():
    one = 3
    def this():
        return one
    return one + 1
    return this
one = 4`) },
    'sp24m1-2': { exam: 'sp24m1', number: '2', title: 'Silence of the Lambda', points: 8,
      intro: 'Complete the environment diagram below, then answer labeled blanks (a)-(f). The blanks with no labels have no questions associated with them and are not scored. If a blank contains an arrow to a function, write the function as it would appear in the diagram.',
      illustration: { src: 'assets/sp24-mt1-q2.png', width: 525, height: 846, alt: 'From the exam: the Silence of the Lambda environment diagram and code. The code executes def r(f), k=2, k,m=k,f(k), return m, n=10, g=(lambda n: k*n)(-1), and r(g). The diagram has Global, f1, f2, and f3 frames with labeled blanks (a)-(e) and a print call.' },
      code: code(`
def r(f):
    k = 2
    k, m = k, f(k)
    return m
n = 10
g = (lambda n: k * n)(-1)
r(g)`),
    },
    'sp24m1-3': { exam: 'sp24m1', number: '3', title: 'Nearly Square', points: 8,
      intro: 'Complete `near_square`, using the provided `solve(b, c)`.',
      code: code(`
def near_square(n, k):
    while True:
        gap = k
        while ⟦a⟧:
            x = ⟦b⟧
            if ⟦c⟧:
                return ⟦d⟧
            ⟦e⟧
        ⟦f⟧`) },
    'sp24m1-4': { exam: 'sp24m1', number: '4', title: 'Nice Dice', points: 16,
      intro: 'Implement `streak`, `changes`, `count_if`, `count_at_least`, and `times`, including the A+ blank.',
      code: code(`
def streak(n):
    d = n % 10
    if ⟦a⟧:
        return False
    while n:
        if ⟦b⟧:
            ⟦c⟧
        n = n // 10
    return ⟦d⟧

def changes(n):
    count = 0
    while n >= 10:
        if ⟦e⟧:
            count = count + 1
        n = n // 10
    return count

def count_if(f):
    def g(n):
        count = 0
        while n:
            if ⟦f⟧:
                count += 1
            n = n // 10
        return count
    return g

def count_at_least(k):
    return count_if(⟦g⟧)

def times(k, n, d):
    return ⟦h⟧

# A+:
def streak(n):
    return ⟦i⟧`) },
  };

  Object.assign(B.EXAMS, EXAMS);
  Object.assign(B.PROBLEMS, PROBLEMS);
  B.QUESTIONS.push(...QUESTIONS);
  Object.assign(B.ANSWER_KEY, ANSWER_KEY);
})();
