import { Chapter } from '../../core/models/chapter.models';

export const FOUNDATIONS: Chapter = {
  slug: 'foundations',
  title: 'Programming Foundations',
  shortTitle: 'Foundations',
  level: 'Foundations',
  order: 2,
  stage: 'foundations',
  readingMinutes: 26,
  definition: {
    heading: 'What the machinery underneath is',
    text:
      'Every algorithm is built from four things: **variables** (named boxes of memory), **references** (a box holding the address of another box rather than a copy), **functions** (a named block of work you can call), and the **call stack** (the pile of paused functions waiting for the one on top to return). Knowing exactly what each one costs is what lets you reason about an algorithm instead of guessing.',
  },
  summary:
    'The machinery every algorithm is written with: how values live in memory, what a reference really is, why an array is fast, and what the call stack is doing while your recursion runs.',
  objectives: [
    'Predict whether assigning a variable copies data or shares it',
    'Explain why reading `a[i]` costs the same regardless of `i`',
    'Describe what happens in memory when a function calls itself',
    'State the loop invariant of a loop you wrote',
    'Find a bug by tracing code on paper instead of guessing',
  ],
  prerequisites: ['why-dsa'],
  sections: [
    {
      id: 'values-and-types',
      title: 'Values, variables and types',
      blocks: [
        {
          kind: 'callout',
          tone: 'note',
          title: 'In plain words',
          text: 'Before any algorithm, you need to know what your program is doing with memory. This chapter is the machinery underneath: where a value actually lives, what a name really points at, and what happens while a function is calling itself.',
        },
        {
          kind: 'para',
          text: 'A variable is a **name bound to a location in memory**. The type tells the machine two things: how many bytes that location occupies, and how to interpret the bits stored there.',
        },
        {
          kind: 'table',
          caption: 'Typical sizes. Exact values vary by language and platform; the orders of magnitude do not.',
          headers: ['Type', 'Bytes', 'Range or meaning', 'Where it bites you'],
          rows: [
            ['`int` (32-bit)', '4', 'about -2.1 billion to 2.1 billion', 'sums of large arrays overflow silently'],
            ['`long` (64-bit)', '8', 'about -9.2 x 10^18 to 9.2 x 10^18', 'the usual fix for overflow'],
            ['`double`', '8', 'approximate real numbers', '`0.1 + 0.2 != 0.3`; never compare with `==`'],
            ['`char`', '1-2', 'a single character code', 'letters can be used as array indices'],
            ['`boolean`', '1', 'true or false', 'cheap flags and visited arrays'],
          ],
        },
        {
          kind: 'callout',
          tone: 'trap',
          title: 'Integer overflow is silent',
          text: 'Adding one to the largest `int` does not raise an error — it wraps around to the smallest. Summing an array of a hundred thousand values near a billion each overflows long before you notice. When totals can be large, use a 64-bit type.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'The same arithmetic, two outcomes',
          source: `int a = 2_000_000_000;
int b = 2_000_000_000;
System.out.println(a + b);              // -294967296  (wrapped)
System.out.println((long) a + b);       // 4000000000  (correct)`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `a = 2_000_000_000
b = 2_000_000_000
print(a + b)              # 4000000000 — Python integers grow as needed

# There is no silent wrap here. The trap moves elsewhere: a value that would
# have overflowed in Java keeps growing, and arithmetic on it gets slower.`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'The Ariane 5 rocket was lost in 1996 because a 64-bit floating-point value was converted into a 16-bit integer that could not hold it. The same class of bug still turns up whenever a counter, a timestamp or an amount of money is stored in a type too small for the largest value it will ever reach — which is why money is stored as whole paise or cents in a 64-bit integer, never as a float.',
        },
      ],
    },
    {
      id: 'memory-model',
      title: 'Where your data actually lives',
      blocks: [
        {
          kind: 'para',
          text: 'Memory is one enormous numbered sequence of bytes. Your program uses two regions of it differently, and almost every confusing bug in early DSA work comes from not knowing which one is in play.',
        },
        {
          kind: 'diagram',
          caption: 'The stack grows and shrinks with function calls; the heap holds anything that must outlive them.',
          art: `          STACK                              HEAP
   (automatic, fast, small)        (manual or GC, large, slower)

  +----------------------+          +--------------------------+
  | solve()   n=5, i=2   |          |  [7][3][9][1][4]         | <- an array
  +----------------------+          +--------------------------+
  | main()    args, list |--------->|  Node{val:3, next:.} ----+--> Node{...}
  +----------------------+          +--------------------------+
       grows downward                     allocated on demand`,
        },
        {
          kind: 'compare',
          columns: [
            {
              title: 'The stack',
              points: [
                'One frame per active function call.',
                'Holds parameters, local variables and the return address.',
                'Freed automatically the instant the function returns.',
                'Very fast: allocation is moving a pointer.',
                'Small — a few megabytes. Deep recursion overflows it.',
              ],
            },
            {
              title: 'The heap',
              points: [
                'Holds objects, arrays and anything with a lifetime you control.',
                'Reached through a reference stored on the stack.',
                'Freed by a garbage collector, or by you in C++.',
                'Slower to allocate; can fragment.',
                'Large — limited by available RAM.',
              ],
            },
          ],
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'A local variable holding an object does not contain the object. It contains the **address** of the object on the heap. That single sentence explains almost every surprise in the next section.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'When a Java or Node service falls over with an out-of-memory error, the question the on-call engineer asks first is whether the heap filled up (too many objects kept alive) or the stack overflowed (recursion too deep). They are different regions with different limits, and the fix for one does nothing for the other.',
        },
      ],
    },
    {
      id: 'value-vs-reference',
      title: 'Value versus reference: the classic confusion',
      blocks: [
        {
          kind: 'para',
          text: 'When you assign one variable to another, does the data get copied, or do both names now point at the same data? The answer depends on the type, and getting it wrong produces bugs that look like magic.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Primitives copy the value; arrays and objects copy the address',
          source: `int x = 5;
int y = x;          // y gets its own copy of 5
y = 9;
// x is still 5

int[] a = {1, 2, 3};
int[] b = a;        // b gets a copy of the ADDRESS, not of the data
b[0] = 99;
// a[0] is now 99 as well - there was only ever one array`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `x = 5
y = x                 # y gets its own copy of 5
y = 9
# x is still 5

a = [1, 2, 3]
b = a                 # b is another name for the SAME list
b[0] = 99
# a[0] is now 99 as well — there was only ever one list

c = a[:]              # this is how you ask for a copy`,
        },
        {
          kind: 'diagram',
          art: `PRIMITIVE                          REFERENCE

 x: [ 5 ]                          a: [ 0x7ff0 ] --+
 y: [ 5 ]   two boxes              b: [ 0x7ff0 ] --+--> [1][99][3]
                                                          one array`,
        },
        {
          kind: 'para',
          text: 'The same rule governs function arguments. Passing an `int` gives the function a private copy; passing an array gives it the address, so any change it makes is visible to the caller after it returns.',
        },
        {
          kind: 'callout',
          tone: 'trap',
          title: 'The bug this causes',
          text: 'Building a list of results in backtracking and adding the *same* working list each time gives you a result full of identical entries — every element is the same reference, and the last mutation overwrote them all. The fix is to add a **copy**: `result.add(new ArrayList<>(current))`.',
        },
        {
          kind: 'check',
          question: 'A function receives an array and does `arr = new int[5]` inside. Does the caller see a new array?',
          answer: 'No. The function reassigned its own local copy of the reference, which points somewhere new only inside the function. The caller still points at the original array. Mutating `arr[0]` would have been visible; reassigning `arr` is not.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A shopping cart page that shows one list of items but lets you edit a copy before checkout is a value-versus-reference decision. Hand the edit form a reference to the real cart and every half-finished change leaks into the order; hand it a copy and "Cancel" works. Frameworks such as React insist on new objects rather than mutated ones for the same reason — a changed reference is how they notice that something changed at all.',
        },
      ],
    },
    {
      id: 'arrays-in-memory',
      title: 'Why array indexing is instant',
      blocks: [
        {
          kind: 'para',
          text: 'An array is a single contiguous block of memory holding equally sized elements. That is the entire definition, and every property of arrays follows from it.',
        },
        {
          kind: 'visual',
          name: 'array-memory',
          caption:
            'Equal-sized slots side by side, so any index is one multiplication away.',
        },
        {
          kind: 'diagram',
          caption: 'Address of element i = base + i * elementSize. One multiplication and one addition, for any i.',
          art: `index:      0      1      2      3      4
           +------+------+------+------+------+
values:    |  17  |   4  |  23  |   8  |  15  |
           +------+------+------+------+------+
address:   1000   1004   1008   1012   1016      (4 bytes each)

a[3]  ->  1000 + 3 * 4  =  1012  ->  8`,
        },
        {
          kind: 'list',
          items: [
            '**Reading or writing `a[i]` is O(1)**, and the cost does not depend on `i` or on the length.',
            '**Inserting in the middle is O(n)**, because everything after the gap must shift.',
            '**The size is fixed** at creation; growing means allocating a bigger block and copying.',
            '**Iteration is unusually fast** because neighbouring elements share a cache line, so the CPU has already fetched the next one.',
          ],
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why this matters later',
          text: 'When you meet a linked list, every one of these properties flips: O(n) to reach an index, O(1) to insert once you are there, no fixed size, and poor cache behaviour. Neither is better — they are opposite trade-offs, and the question is always which one your problem needs.',
        },
      ],
    },
    {
      id: 'strings',
      title: 'Strings and the cost of building them',
      blocks: [
        {
          kind: 'para',
          text: 'A string is an array of characters with extra convenience. In Java, Python and C#, strings are **immutable** — every operation that appears to modify one actually builds a new string.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'The same loop, quadratic and linear',
          source: `// O(n^2): each += copies the whole string built so far
String s = "";
for (int i = 0; i < n; i++) s += i;

// O(n): a mutable buffer, resized rarely, copied once at the end
StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++) sb.append(i);
String s2 = sb.toString();`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `# O(n^2): each += builds a whole new string
s = ''
for i in range(n):
    s += str(i)

# O(n): collect the pieces, join once at the end
parts = [str(i) for i in range(n)]
s = ''.join(parts)`,
        },
        {
          kind: 'para',
          text: 'For n = 100,000 the first loop performs billions of character copies and the second performs a few hundred thousand. This is the single most common accidental quadratic in interview code.',
        },
        {
          kind: 'table',
          headers: ['Language', 'Mutable builder'],
          rows: [
            ['Java', '`StringBuilder`'],
            ['C++', '`std::string` is already mutable; use `+=` freely, and `reserve()` if you know the size'],
            ['Python', 'collect into a list, then `"".join(parts)`'],
          ],
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Building a large CSV or HTML report by concatenating strings in a loop is a classic cause of an export button that works in testing and times out in production. Every language\'s builder type — `StringBuilder` in Java, `"".join()` in Python — exists to turn that quadratic copying back into a single linear pass.',
        },
      ],
    },
    {
      id: 'functions-and-stack',
      title: 'Functions and the call stack',
      blocks: [
        {
          kind: 'para',
          text: 'Calling a function pushes a **stack frame**: a small record holding its arguments, its local variables and the address to return to. Returning pops that frame. Nothing else happens, and understanding this makes recursion stop feeling like magic.',
        },
        {
          kind: 'code',
          language: 'java',
          source: `int factorial(int n) {
    if (n <= 1) return 1;          // base case
    return n * factorial(n - 1);   // recursive case
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def factorial(n: int) -> int:
    if n <= 1:
        return 1               # base case
    return n * factorial(n - 1)   # recursive case`,
        },
        {
          kind: 'diagram',
          caption: 'factorial(4): frames pile up until the base case, then unwind, each multiplying on the way out.',
          art: `call phase                       return phase

factorial(4)                     4 * 6  = 24
  factorial(3)                   3 * 2  = 6
    factorial(2)                 2 * 1  = 2
      factorial(1) -> 1          1`,
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'Every recursive function needs two things: a **base case** that returns without recursing, and a **recursive case** that moves strictly closer to it. Missing either one gives you infinite recursion and a stack overflow.',
        },
        {
          kind: 'para',
          text: 'Recursion depth costs memory. A recursion `n` levels deep uses O(n) stack space even if it allocates nothing itself, which is why a recursive traversal of a linked list with a million nodes crashes while the loop version does not.',
        },
        {
          kind: 'check',
          question: 'Why does a recursive solution sometimes crash where an iterative one with the same complexity does not?',
          answer: 'The stack is only a few megabytes. Each frame costs tens of bytes, so depth in the hundreds of thousands exhausts it. The iterative version keeps its state on the heap, which is orders of magnitude larger.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Every stack trace you have read in a crash report is a printout of the call stack at the moment things failed: one line per frame, newest first. Reading it top to bottom is literally walking the frames that were pushed to get there.',
        },
      ],
    },
    {
      id: 'loops-and-invariants',
      title: 'Loops and the invariant idea',
      blocks: [
        {
          kind: 'para',
          text: 'A **loop invariant** is a statement that is true before the loop starts, stays true after every iteration, and therefore is true when the loop ends. It is the closest thing to a proof that you will use daily, and it is what makes tricky loops writable.',
        },
        {
          kind: 'loop',
          title: 'A linear search, with its invariant',
          init: '`i = 0`',
          test: '`i < n`?',
          cases: [
            {
              when: 'a[i] == target',
              then: 'Return `i` — found.',
            },
            {
              when: 'otherwise',
              then: '`i++`. Invariant: the target is not in `a[0..i)`.',
            },
          ],
          exit: 'Return `-1` — the invariant now covers the whole array.',
          caption: 'Every loop has this shape: set up, test, do one unit of work, test again. The invariant is the sentence that stays true each time the test runs.',
        },
        {
          kind: 'figure',
          height: 172,
          label: 'A partially scanned array with the running maximum marked',
          caption: 'Naming the invariant is how you know the loop is right without running it.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">An invariant is a sentence that is true every time round</text>
<rect x="60" y="40" width="62" height="42" rx="4" class="dg-muted" />
<text x="91" y="65.5" class="dg-t" text-anchor="middle">4</text>
<rect x="130" y="40" width="62" height="42" rx="4" class="dg-fill2" />
<text x="161" y="65.5" class="dg-on" text-anchor="middle">9</text>
<rect x="200" y="40" width="62" height="42" rx="4" class="dg-muted" />
<text x="231" y="65.5" class="dg-t" text-anchor="middle">2</text>
<rect x="270" y="40" width="62" height="42" rx="4" class="dg-box" />
<text x="301" y="65.5" class="dg-t" text-anchor="middle">7</text>
<rect x="340" y="40" width="62" height="42" rx="4" class="dg-box" />
<text x="371" y="65.5" class="dg-t" text-anchor="middle">5</text>
<path class="dg-thin" d="M60 92 q0 6 6 6 H159 q6 0 6 6 q0 -6 6 -6 H264 q6 0 6 -6" />
<text x="165" y="118" class="dg-m" text-anchor="middle">already seen</text>
<text x="420" y="66" class="dg-m" text-anchor="start">largest = 9</text>
<text x="420" y="92" class="dg-s" text-anchor="start">true before the step,</text>
<text x="420" y="112" class="dg-s" text-anchor="start">true after it</text>
<text x="0" y="160" class="dg-s" text-anchor="start">true at the start, preserved by one step, so true at the end — that is the proof</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Invariant: max holds the largest value among a[0..i-1]',
          source: `int max = a[0];                    // true for the first element
for (int i = 1; i < a.length; i++) {
    if (a[i] > max) max = a[i];    // still true after extending by one
}
// loop ended with i == a.length, so max holds the largest of all`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `largest = a[0]                 # true for the first element

for value in a[1:]:
    if value > largest:
        largest = value        # still true after extending by one

# the loop ended having seen every element, so largest holds the largest of all`,
        },
        {
          kind: 'para',
          text: 'State the invariant before you write the body and the boundaries stop being guesswork. Most off-by-one errors are an invariant that was true for `a[0..i-1]` being used as though it were true for `a[0..i]`.',
        },
        {
          kind: 'callout',
          tone: 'trap',
          title: 'Half-open ranges',
          text: 'Prefer `[lo, hi)` — inclusive start, exclusive end. The length is simply `hi - lo`, an empty range is `lo == hi`, and splitting at `mid` gives `[lo, mid)` and `[mid, hi)` with no gaps or overlaps. Most fence-post bugs disappear with this convention.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A bank\'s end-of-day reconciliation loop keeps one invariant: the money processed so far equals the sum of the transactions processed so far. If it ever stops holding, the loop halts and flags the exact transaction where it broke — which is far more useful than discovering a mismatch in the final total with no idea where it came from.',
        },
      ],
    },
    {
      id: 'objects',
      title: 'Classes, objects and custom structures',
      blocks: [
        {
          kind: 'para',
          text: 'A class groups related data, and sometimes behaviour, under one name. In DSA you use them mainly to define the nodes that structures are built from.',
        },
        {
          kind: 'figure',
          height: 212,
          label: 'Two variables pointing at the same array object',
          caption: 'Most aliasing bugs are this picture, misremembered.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">A reference is an address, not a copy</text>
<rect x="40" y="40" width="110" height="40" rx="6" class="dg-fill" />
<text x="95" y="64.5" class="dg-t" text-anchor="middle">a</text>
<rect x="40" y="100" width="110" height="40" rx="6" class="dg-fill" />
<text x="95" y="124.5" class="dg-t" text-anchor="middle">b</text>
<path class="dg-line" marker-end="url(#ah)" d="M150 60 L300 82" />
<path class="dg-line" marker-end="url(#ah)" d="M150 120 L300 94" />
<rect x="310" y="62" width="200" height="52" rx="6" class="dg-box" />
<text x="410" y="92.5" class="dg-t" text-anchor="middle">[1, 2, 3]</text>
<text x="410" y="134" class="dg-s" text-anchor="middle">one object, two names</text>
<text x="410" y="172" class="dg-s" text-anchor="middle">b[0] = 99 changes what a sees, because there is only one array</text>
<text x="0" y="200" class="dg-s" text-anchor="start">primitives copy the value; everything else copies the address</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'The building blocks of a linked list and a binary tree',
          source: `class ListNode {
    int val;
    ListNode next;          // reference to the next node, or null
    ListNode(int val) { this.val = val; }
}

class TreeNode {
    int val;
    TreeNode left, right;   // two references instead of one
    TreeNode(int val) { this.val = val; }
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `class ListNode:
    def __init__(self, val: int) -> None:
        self.val = val
        self.next: ListNode | None = None    # reference to the next node


class TreeNode:
    def __init__(self, val: int) -> None:
        self.val = val
        self.left: TreeNode | None = None    # two references instead of one
        self.right: TreeNode | None = None`,
        },
        {
          kind: 'para',
          text: 'That is the whole difference between a list and a binary tree at the data level: one forward reference versus two. Everything else is which order you follow them in.',
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'When you store your own objects in a hash set or use them as map keys, you must define equality and hashing consistently (`equals`/`hashCode` in Java, `__eq__`/`__hash__` in Python, a hash functor in C++). Skipping this gives lookups that silently never match.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A file explorer is a tree of objects: each folder node holds a name and a list of references to its children. The browser\'s DOM is the same shape — every element is an object pointing to its child elements — and "Inspect element" is a tree traversal you drive with the mouse.',
        },
      ],
    },
    {
      id: 'io',
      title: 'Reading input without losing time',
      blocks: [
        {
          kind: 'para',
          text: 'On large inputs, unbuffered input and output can dominate your running time. If a solution is timing out and the algorithm is provably fast enough, check the I/O before you rewrite the algorithm.',
        },
        {
          kind: 'table',
          headers: ['Language', 'Slow', 'Fast'],
          rows: [
            ['Java', '`Scanner`', '`BufferedReader` + `StringTokenizer`, and `StringBuilder` for output'],
            ['C++', '`cin` with sync enabled', '`ios_base::sync_with_stdio(false); cin.tie(nullptr);`'],
            ['Python', '`input()` in a loop', '`sys.stdin.readline`, or `sys.stdin.read().split()` once'],
          ],
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Log shippers and database import tools read and write in large buffered chunks rather than one line at a time for exactly this reason. Loading a million-row CSV line by line with unbuffered reads can take minutes; the same data through a buffered reader takes seconds, with no change to the logic.',
        },
      ],
    },
    {
      id: 'debugging',
      title: 'Debugging by hand-tracing',
      blocks: [
        {
          kind: 'para',
          text: 'The most valuable debugging skill in this subject is not a debugger. It is a table on paper.',
        },
        {
          kind: 'steps',
          items: [
            {
              title: 'Shrink the input',
              text: 'Find the smallest input that still fails. Four elements is usually enough, and the bug is easier to see than in the original hundred.',
            },
            {
              title: 'Draw a column per variable',
              text: 'One row per iteration. Fill it in by reading the code, not by running it — you are testing your understanding, not the machine.',
            },
            {
              title: 'Compare against what you expected',
              text: 'The first row where reality diverges from your expectation contains the bug, and it is nearly always a boundary or an update in the wrong order.',
            },
            {
              title: 'Check the usual suspects',
              text: 'Empty input, a single element, all values equal, negatives, the very first and very last index, and an update that happens before the check instead of after.',
            },
          ],
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'If you cannot trace your own code by hand on five elements, you do not yet understand it well enough to explain it in an interview — and explaining it is half of what is being assessed.',
        },
        {
          kind: 'decide',
          title: 'My code gives the wrong answer — where do I look?',
          start: 'A test fails, or the output looks wrong.',
          questions: [
            {
              ask: 'Does it fail on an empty or one-element input?',
              yes: 'A missing **edge case**. Guard it at the very top.',
            },
            {
              ask: 'Is the answer off by exactly one?',
              yes: 'Check `<` versus `<=`, and where the loop starts and stops.',
            },
            {
              ask: 'Does it crash with an index out of range or a null?',
              yes: 'Hand-trace the **last iteration** — a pointer stepped past the end.',
            },
            {
              ask: 'Does changing one variable mysteriously change another?',
              yes: '**Value versus reference** — you shared an object instead of copying it.',
            },
            {
              ask: 'Is it correct on small inputs but far too slow on large ones?',
              yes: 'Not a bug — a **complexity** problem. See the next topic.',
            },
          ],
          otherwise: 'Hand-trace a tiny input line by line, writing every variable in a table, until the table disagrees with what you expected.',
        },
      ],
    },
  ],
  keyTakeaways: [
    'A variable is a name for a memory location; the type fixes its size and interpretation.',
    'The stack holds call frames and dies with the call; the heap holds objects reached through references.',
    'Primitives copy on assignment, references share. This one rule explains most beginner bugs.',
    'Arrays are contiguous, so indexing is O(1) and middle insertion is O(n).',
    'Immutable strings make `+=` in a loop quadratic; use a builder.',
    'Recursion is stack frames. A base case, progress toward it, and O(depth) memory.',
    'State the loop invariant first and the boundaries stop being guesswork.',
    'Trace on paper with tiny inputs before reaching for a debugger.',
  ],
};
