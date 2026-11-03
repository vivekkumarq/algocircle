import { Chapter } from '../../core/models/chapter.models';

export const BINARY_SEARCH: Chapter = {
  slug: 'binary-search',
  title: 'Binary Search',
  shortTitle: 'Binary Search',
  level: 'Core',
  order: 10,
  stage: 'binary-search',
  readingMinutes: 26,
  definition: {
    heading: 'What binary search is',
    text:
      '**Binary search** repeatedly halves a range that is known to contain the answer, discarding the half that cannot hold it, until one candidate is left — `O(log n)` instead of `O(n)`. It needs a **monotone** predicate: something that is false, false, false, then true, true, true across the range. That range is often a sorted array, but just as often it is the range of possible answers.',
  },
  summary:
    'Halving a monotonic search space — first over a sorted array, then over the answer itself, which is what turns many "minimise the maximum" problems from impossible into routine.',
  objectives: [
    'Write a binary search that terminates and has no off-by-one error',
    'Implement lower bound and upper bound and say what each returns',
    'Search a rotated sorted array by deciding which half is sorted',
    'Recognise "binary search on the answer" and write the feasibility check',
    'Explain the monotonicity that any binary search depends on',
  ],
  prerequisites: ['arrays', 'complexity'],
  sections: [
    {
      id: 'idea',
      title: 'The idea, and the one requirement',
      blocks: [
        {
          kind: 'callout',
          tone: 'note',
          title: 'In plain words',
          text: 'Think of finding a word in a paper dictionary. You open it in the middle, decide which half your word is in, and ignore the other half completely. Twenty of those decisions is enough for a million entries.',
        },
        {
          kind: 'para',
          text: 'Binary search needs exactly one thing: a search space that is **monotonic** with respect to your question. Look at the middle, decide which half can be discarded, repeat. Each step halves what is left, so `n` becomes 1 in about `log2(n)` steps.',
        },
        {
          kind: 'visual',
          name: 'binary-search',
          caption:
            'Ten values, never more than four comparisons. Doubling the array would add just one more.',
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'The array being sorted is not the requirement — it is the most common way of satisfying the requirement. The real condition is that the answer to "is the target to the left or the right?" is consistent everywhere.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Classic search - returns an index, or -1',
          source: `int lo = 0, hi = n - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;         // never lo + hi: that can overflow
    if (a[mid] == target) return mid;
    if (a[mid] < target)  lo = mid + 1;   // target is strictly right
    else                  hi = mid - 1;   // target is strictly left
}
return -1;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `lo, hi = 0, len(a) - 1

while lo <= hi:
    mid = (lo + hi) // 2           # Python ints never overflow, so this is safe
    if a[mid] == target:
        return mid

    if a[mid] < target:
        lo = mid + 1               # target is strictly right
    else:
        hi = mid - 1               # target is strictly left

return -1`,
        },
        {
          kind: 'callout',
          tone: 'trap',
          title: 'Three bugs that account for almost all failures',
          text: '`(lo + hi) / 2` overflows for large indices — use `lo + (hi - lo) / 2`. `lo <= hi` versus `lo < hi` changes whether the final single element is examined. And a branch that sets `lo = mid` instead of `mid + 1` can leave the range unchanged, which loops forever.',
        },
      ],
    },
    {
      id: 'invariant',
      title: 'Getting the boundaries right, once',
      blocks: [
        {
          kind: 'para',
          text: 'Rather than memorising variants, keep one invariant in mind and derive the rest. Using a half-open range `[lo, hi)` — `lo` inclusive, `hi` exclusive — removes most of the arithmetic.',
        },
        {
          kind: 'loop',
          title: 'Classic binary search',
          init: '`lo = 0`, `hi = n − 1`',
          test: '`lo ≤ hi`?',
          step: '`mid = lo + (hi − lo) / 2`',
          cases: [
            {
              when: 'a[mid] == target',
              then: 'Found — return `mid`',
            },
            {
              when: 'a[mid] < target',
              then: 'Discard the left half: `lo = mid + 1`',
            },
            {
              when: 'a[mid] > target',
              then: 'Discard the right half: `hi = mid − 1`',
            },
          ],
          exit: 'Not found — `lo` is where it would be inserted',
          caption: 'Every pass halves what is left: about `log₂ n` passes — 20 for a million values.',
        },
        {
          kind: 'figure',
          height: 198,
          label: 'A search range with ruled-out regions either side of the live interval',
          caption: 'Every correct binary search is a sentence about what the range still contains.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">The half-open range: lo is "maybe", hi is "definitely past the end"</text>
<rect x="40" y="36" width="200" height="44" rx="6" class="dg-muted" />
<text x="140" y="62.5" class="dg-t" text-anchor="middle">ruled out</text>
<rect x="240" y="36" width="200" height="44" rx="6" class="dg-fill" />
<text x="340" y="62.5" class="dg-t" text-anchor="middle">still possible</text>
<rect x="440" y="36" width="140" height="44" rx="6" class="dg-muted" />
<text x="510" y="62.5" class="dg-t" text-anchor="middle">ruled out</text>
<text x="240" y="104" class="dg-m" text-anchor="middle">lo</text>
<text x="440" y="104" class="dg-m" text-anchor="middle">hi</text>
<path class="dg-line" marker-end="url(#ah)" d="M240 100 L240 86" />
<path class="dg-line" marker-end="url(#ah)" d="M440 100 L440 86" />
<text x="340" y="134" class="dg-s" text-anchor="middle">answer is somewhere in [lo, hi)</text>
<text x="340" y="156" class="dg-s" text-anchor="middle">loop ends when the range is empty, and lo is the answer</text>
<text x="0" y="186" class="dg-s" text-anchor="start">pick one convention and the off-by-one questions stop being questions</text>`,
        },
        {
          kind: 'list',
          items: [
            'The answer, if it exists, is always inside `[lo, hi)`.',
            'The loop runs while `lo < hi`; an empty range means `lo == hi`.',
            'The size of the range is simply `hi - lo`.',
            'When the loop ends, `lo == hi` is the boundary you were looking for.',
          ],
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'The half-open form: no -1, no <=',
          source: `int lo = 0, hi = n;                   // hi is exclusive
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (condition(a[mid])) hi = mid;   // mid might be the answer - keep it
    else                   lo = mid + 1;
}
return lo;                             // first index where the condition is true`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `lo, hi = 0, len(a)                 # hi is exclusive

while lo < hi:
    mid = (lo + hi) // 2
    if condition(a[mid]):
        hi = mid                   # mid might be the answer - keep it
    else:
        lo = mid + 1

return lo                          # first index where the condition is true

# the standard library has both halves: bisect_left and bisect_right`,
        },
        {
          kind: 'callout',
          tone: 'why',
          text: 'This form finds the **boundary** between "condition false" and "condition true". Nearly every binary search variant is that boundary with a different condition, which is why learning one template beats memorising five.',
        },
      ],
    },
    {
      id: 'bounds',
      title: 'Lower bound, upper bound, and counting',
      blocks: [
        {
          kind: 'para',
          text:
            'Once duplicates are allowed, "find the target" stops being a single question. Is the caller after the first copy, the last one, how many there are, or where a new one would go? All four are answered by the same loop with one comparison changed, which is why it is worth learning them as a set rather than reinventing the boundary each time.',
        },
        {
          kind: 'table',
          headers: ['Function', 'Condition', 'Returns'],
          rows: [
            ['lower bound', '`a[mid] >= target`', 'first index with a value at least the target'],
            ['upper bound', '`a[mid] > target`', 'first index with a value strictly greater'],
            ['first occurrence', 'lower bound', 'if `a[lo] == target`, that is it'],
            ['last occurrence', 'upper bound', '`upper - 1`'],
            ['count of target', 'both', '`upper - lower`'],
            ['insertion point', 'lower bound', 'where the value would go to keep order'],
          ],
        },
        {
          kind: 'para',
          text:
            'The two names are less confusing than they look. **Lower bound** finds the first position whose value is not below the target — the leftmost place the target could sit. **Upper bound** finds the first position whose value is strictly above it — one past the rightmost copy. Everything in the table is built from those two: the count is the gap between them, and the last occurrence is one before the upper bound.',
        },
        {
          kind: 'diagram',
          art: `array:   [1][2][2][2][5][7]
index:    0  1  2  3  4  5

target 2:  lower = 1, upper = 4, count = 3
target 3:  lower = 4, upper = 4, count = 0  (absent)`,
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'These exist in the standard libraries — `Arrays.binarySearch` with adjustments in Java, `lower_bound`/`upper_bound` in C++, and `bisect_left`/`bisect_right` in Python. Know the names, and still be able to write them.',
        },
        {
          kind: 'para',
          text:
            'Both return a position even when the target is absent, and that is deliberate rather than a quirk. The position they return is exactly where the value would have to be inserted to keep the array sorted, which is why the same function answers "where does this go?" without any extra work.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'An e-commerce "price between ₹500 and ₹2,000" filter over a price-sorted index is two bound searches: lower bound for 500, upper bound for 2,000, and everything between them is the result — along with its count, for free.',
        },
      ],
    },
    {
      id: 'rotated',
      title: 'Rotated sorted arrays',
      blocks: [
        {
          kind: 'para',
          text: 'A sorted array rotated at an unknown point is no longer monotonic overall — but at any split, **at least one half is still sorted**. That is enough to keep halving.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Search in a rotated array with distinct values',
          source: `int lo = 0, hi = n - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;

    if (a[lo] <= a[mid]) {                       // left half is sorted
        if (a[lo] <= target && target < a[mid]) hi = mid - 1;
        else                                    lo = mid + 1;
    } else {                                     // right half is sorted
        if (a[mid] < target && target <= a[hi])  lo = mid + 1;
        else                                     hi = mid - 1;
    }
}
return -1;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `lo, hi = 0, len(a) - 1

while lo <= hi:
    mid = (lo + hi) // 2
    if a[mid] == target:
        return mid

    if a[lo] <= a[mid]:                                  # left half is sorted
        if a[lo] <= target < a[mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    else:                                                # right half is sorted
        if a[mid] < target <= a[hi]:
            lo = mid + 1
        else:
            hi = mid - 1

return -1`,
        },
        {
          kind: 'diagram',
          art: `[4][5][6][7][0][1][2]
             ^mid

a[lo]=4 <= a[mid]=7  ->  left half [4..7] is sorted
target 1 is not inside [4, 7)  ->  discard the left half`,
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'With duplicates, `a[lo] == a[mid] == a[hi]` tells you nothing about which side is sorted. The fallback is to shrink `lo` by one and accept `O(n)` in that degenerate case — mention it rather than pretending the log bound still holds.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Log files that wrap around — a circular buffer where the oldest entry is somewhere in the middle — are rotated sorted arrays by timestamp. Finding "the first entry after 10:00" in one uses exactly the "one half is still sorted" argument.',
        },
      ],
    },
    {
      id: 'on-answer',
      title: 'Binary search on the answer',
      blocks: [
        {
          kind: 'para',
          text: 'This is the technique that promotes binary search from "search a sorted array" to a general problem-solving tool. When the answer is a number in a known range, and feasibility is monotonic in that number, binary search the answer itself.',
        },
        {
          kind: 'steps',
          items: [
            {
              title: 'Identify what you are choosing',
              text: 'A capacity, a speed, a number of days, a maximum allowed value.',
            },
            {
              title: 'Bound the range',
              text: 'The smallest and largest conceivable answers — usually the max element and the total sum.',
            },
            {
              title: 'Write `feasible(x)`',
              text: 'A greedy or linear check answering "can it be done with x?" It must be false below the answer and true at and above it.',
            },
            {
              title: 'Binary search the boundary',
              text: 'The first `x` where `feasible(x)` becomes true is the answer.',
            },
          ],
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Split an array into m parts, minimising the largest part sum',
          source: `int lo = max(a), hi = sum(a);            // any valid answer lies here
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (feasible(a, m, mid)) hi = mid;
    else                     lo = mid + 1;
}
return lo;

boolean feasible(int[] a, int m, int limit) {
    int parts = 1, running = 0;
    for (int value : a) {
        if (running + value > limit) { parts++; running = 0; }
        running += value;
    }
    return parts <= m;                    // fits within m parts
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def split_array(a: list[int], m: int) -> int:
    lo, hi = max(a), sum(a)            # any valid answer lies here

    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(a, m, mid):
            hi = mid
        else:
            lo = mid + 1

    return lo


def feasible(a: list[int], m: int, limit: int) -> bool:
    parts, running = 1, 0

    for value in a:
        if running + value > limit:
            parts += 1
            running = 0
        running += value

    return parts <= m                  # fits within m parts`,
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why feasibility must be monotonic',
          text: 'If a limit of 40 works, so does 41 — extra room never hurts. That is what makes the predicate false-then-true with a single boundary, which is the only thing binary search needs.',
        },
        {
          kind: 'table',
          caption: 'The same shape, in different clothes.',
          headers: ['Problem', 'What you binary search', 'feasible(x)'],
          rows: [
            ['Ship packages in D days', 'ship capacity', 'days needed with capacity x is at most D'],
            ['Eat bananas in H hours', 'eating speed', 'hours needed at speed x is at most H'],
            ['Split array to minimise largest sum', 'the largest allowed sum', 'parts needed is at most m'],
            ['Place k cows with max spacing', 'the minimum gap', 'k cows fit with gap at least x'],
            ['Smallest divisor with a sum threshold', 'the divisor', 'the sum of ceilings is within the threshold'],
          ],
        },
        {
          kind: 'check',
          question: 'The problem says "minimise the maximum" or "maximise the minimum". What should you try first?',
          answer: 'Binary search on the answer. That phrasing is the strongest signal in the whole subject — it almost always means a monotonic feasibility check exists.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Choosing the smallest server capacity that still handles peak traffic, or the lowest bitrate at which a video still looks acceptable, is binary search on the answer: test a candidate, and the result tells you which half of the range to keep.',
        },
      ],
    },
    {
      id: 'other-spaces',
      title: 'Searching other spaces',
      blocks: [
        {
          kind: 'para',
          text:
            'Nothing in the method requires an array. Binary search needs one thing only: a range of candidates, and a test that is false for a while and then true for the rest. When those exist, halving applies — and the candidates are often answers rather than elements.',
        },
        {
          kind: 'list',
          items: [
            '**2D matrix, rows sorted and each row starting after the previous ends:** treat it as one flat array of length `rows * cols` and map `mid` back with `/` and `%`.',
            '**Matrix sorted by rows and columns only:** start at the top-right corner and move left or down — that is a staircase walk in `O(rows + cols)`, not a binary search.',
            '**Real numbers:** loop a fixed number of times (about 100) or until `hi - lo` is below a tolerance, since exact equality never happens with floating point.',
            '**Unknown length (a stream or an API):** double an index until you overshoot, then binary search inside that range.',
            '**Peak finding:** compare `a[mid]` with `a[mid+1]`; the peak is on the side that goes uphill. It works without any sorting at all.',
          ],
        },
        {
          kind: 'figure',
          height: 226,
          label: 'A row of candidate answers where a feasibility test flips from no to yes',
          caption: 'Searching the answer space is the same algorithm with a different range.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">The range does not have to be an array</text>
<rect x="40" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="71" y="60.5" class="dg-t" text-anchor="middle">1</text>
<rect x="108" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="139" y="60.5" class="dg-t" text-anchor="middle">2</text>
<rect x="176" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="207" y="60.5" class="dg-t" text-anchor="middle">3</text>
<rect x="244" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="275" y="60.5" class="dg-t" text-anchor="middle">4</text>
<rect x="312" y="36" width="62" height="40" rx="4" class="dg-fill2" />
<text x="343" y="60.5" class="dg-on" text-anchor="middle">5</text>
<rect x="380" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="411" y="60.5" class="dg-t" text-anchor="middle">6</text>
<rect x="448" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="479" y="60.5" class="dg-t" text-anchor="middle">7</text>
<rect x="516" y="36" width="62" height="40" rx="4" class="dg-box" />
<text x="547" y="60.5" class="dg-t" text-anchor="middle">8</text>
<text x="320" y="96" class="dg-s" text-anchor="middle">candidate answers, smallest to largest</text>
<text x="40" y="132" class="dg-m" text-anchor="start">feasible?</text>
<text x="71" y="132" class="dg-s" text-anchor="middle">no</text>
<text x="139" y="132" class="dg-s" text-anchor="middle">no</text>
<text x="207" y="132" class="dg-s" text-anchor="middle">no</text>
<text x="275" y="132" class="dg-s" text-anchor="middle">no</text>
<text x="343" y="132" class="dg-m" text-anchor="middle">yes</text>
<text x="411" y="132" class="dg-m" text-anchor="middle">yes</text>
<text x="479" y="132" class="dg-m" text-anchor="middle">yes</text>
<text x="547" y="132" class="dg-m" text-anchor="middle">yes</text>
<path class="dg-line" d="M316 148 L316 168" />
<text x="316" y="186" class="dg-s" text-anchor="middle">the boundary is what you are searching for</text>
<text x="0" y="214" class="dg-s" text-anchor="start">if the predicate is no-no-no-yes-yes, binary search applies</text>`,
        },
        {
          kind: 'para',
          text:
            'The giveaway in a problem statement is a superlative plus a feasibility question: the *smallest* capacity that still finishes in time, the *largest* minimum distance, the *fewest* days. Rephrase it as "is X good enough?", check that a yes at X implies a yes at anything larger, and you have a monotone predicate to search over.',
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'Peak finding is the clearest proof that binary search is about monotonic decisions, not sorted data. Nothing is sorted, yet each comparison still eliminates half the space.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            '`git bisect` is binary search over commit history. You mark one commit good and one bad, and git checks out the midpoint for you to test; in about 10 steps it pins down the exact change that broke something among a thousand commits.',
        },
      ],
    },
    {
      id: 'checklist',
      title: 'Checklist',
      blocks: [
        {
          kind: 'para',
          text:
            'Almost every broken binary search fails for one of four reasons: the range convention was never decided, the midpoint overflowed, a branch failed to shrink the range, or the loop exited without checking whether the survivor actually matches. Run through these before you reach for a debugger.',
        },
        {
          kind: 'list',
          ordered: true,
          items: [
            'Is there a monotonic decision I can make at the midpoint?',
            'Am I searching an index, or searching the answer itself?',
            'Did I use `lo + (hi - lo) / 2`?',
            'Does every branch strictly shrink the range, so the loop must end?',
            'For duplicates: do I want the first, the last, or any occurrence?',
            'Did I test a size-1 array, an empty array, target absent, target at both ends?',
            'For answer-search: is `feasible` genuinely monotonic, and are my bounds valid?',
          ],
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'If a binary search hangs, the cause is a branch that does not shrink the range — typically `lo = mid` when `mid` is already `lo`. Trace a two-element array by hand and the culprit appears immediately.',
        },
        {
          kind: 'decide',
          title: 'Which binary search?',
          start: 'You suspect binary search.',
          questions: [
            {
              ask: 'Sorted array, find one exact value?',
              yes: '**Classic search** with `lo ≤ hi`.',
            },
            {
              ask: 'First or last position of a value, or how many there are?',
              yes: '**Lower bound / upper bound**.',
            },
            {
              ask: 'Sorted, but rotated?',
              yes: 'Find which **half is sorted**, then check whether the target lies in it.',
            },
            {
              ask: 'Smallest / largest value that makes something feasible, and feasibility flips only once?',
              yes: '**Binary search on the answer** with a `canDo(x)` check.',
            },
            {
              ask: 'A peak, or values that rise and then fall?',
              yes: 'Compare `mid` with `mid + 1` and move towards the higher side.',
            },
          ],
          otherwise: 'There is no yes/no split that flips exactly once — binary search does not apply.',
        },
      ],
    },
  ],
  keyTakeaways: [
    'Binary search needs monotonicity, not sorting — sorting is just the common way to get it.',
    'One half-open template finds the boundary between false and true; every variant is a different condition.',
    'Use `lo + (hi - lo) / 2` and make sure every branch shrinks the range.',
    'Lower and upper bound give first, last, count and insertion point.',
    'In a rotated array at least one half is always sorted; decide with `a[lo] <= a[mid]`.',
    '"Minimise the maximum" or "maximise the minimum" means binary search on the answer.',
    'The feasibility check must be false below the answer and true above it.',
    'Peak finding works with no sorted data at all, which shows what the technique really needs.',
  ],
};
