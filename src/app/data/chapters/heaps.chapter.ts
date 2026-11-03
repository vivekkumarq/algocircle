import { Chapter } from '../../core/models/chapter.models';

export const HEAPS: Chapter = {
  slug: 'heaps',
  title: 'Heaps & Priority Queues',
  shortTitle: 'Heaps',
  level: 'Core',
  order: 16,
  stage: 'heaps',
  readingMinutes: 24,
  definition: {
    heading: 'What a heap is',
    text:
      'A **heap** is a complete binary tree stored in an array, where every parent compares favourably with its children — smallest on top in a min-heap, largest on top in a max-heap. It promises one thing only: constant-time access to the extreme element, with `O(log n)` to insert one or remove it. It does **not** keep the rest sorted, and that is exactly why it is cheaper than a sorted structure.',
  },
  summary:
    'A partial order that hands you the extreme element in constant time and restores itself in logarithmic time. Top-K, k-way merges, streaming medians and scheduling all reduce to picking the right heap.',
  objectives: [
    'Explain why a heap is stored in a flat array with no pointers',
    'Trace sift-up and sift-down and give their costs',
    'Say why building a heap is `O(n)` and not `O(n log n)`',
    'Choose a min-heap or a max-heap for a top-K problem and justify it',
    'Maintain a running median with two heaps',
  ],
  prerequisites: ['trees'],
  sections: [
    {
      id: 'idea',
      title: 'A weaker order, and why that is the point',
      blocks: [
        {
          kind: 'callout',
          tone: 'note',
          title: 'In plain words',
          text: 'A structure that always knows its smallest item without keeping everything in order. Keeping only that much order is far cheaper than sorting, and it is usually all you actually need.',
        },
        {
          kind: 'para',
          text: 'A sorted array knows the full order and costs `O(n log n)` to build. Often you only ever need the smallest or largest element. A heap maintains just enough order for that — the **heap property** — and everything else stays unsorted.',
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'Min-heap property: every node is smaller than or equal to both of its children. Nothing is said about siblings or about left versus right. That weaker promise is exactly why maintaining it is cheap.',
        },
        {
          kind: 'diagram',
          caption: 'A valid min-heap. The 8 sitting above the 3 is fine — they are in different subtrees.',
          art: `            [ 1 ]
           /     \\
       [ 3 ]     [ 2 ]
       /   \\     /
   [ 8 ] [ 5 ] [ 4 ]

root is the minimum; no ordering between 8 and 4`,
        },
        {
          kind: 'table',
          headers: ['Operation', 'Cost', 'Why'],
          rows: [
            ['Peek at the minimum', '`O(1)`', 'it is the root'],
            ['Insert', '`O(log n)`', 'append, then sift up at most the height'],
            ['Remove the minimum', '`O(log n)`', 'swap in the last element, sift down'],
            ['Build from an array', '`O(n)`', 'sift down from the middle — see below'],
            ['Search for an arbitrary value', '`O(n)`', 'no ordering to guide a search'],
            ['Heap sort', '`O(n log n)`', 'build once, extract `n` times'],
          ],
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A hospital emergency department sees patients by urgency, not arrival time, and only ever needs "who is most urgent right now". Operating-system schedulers, print queues with priorities and ride-hailing dispatch all need the same single answer, which is why a heap is enough.',
        },
      ],
    },
    {
      id: 'array',
      title: 'Stored as a flat array',
      blocks: [
        {
          kind: 'para',
          text: 'A heap is a **complete** binary tree: every level is full except possibly the last, which fills left to right. That regularity means the tree structure can be inferred from indices, so no child pointers are stored at all.',
        },
        {
          kind: 'visual',
          name: 'heap',
          caption:
            'Insert 2 and watch it sift up. The array below is the same structure.',
        },
        {
          kind: 'diagram',
          caption: 'Index arithmetic replaces pointers, and the array stays contiguous and cache-friendly.',
          art: `tree:            1
                / \\
               3   2
              / \\ /
             8  5 4

array:  [ 1 ][ 3 ][ 2 ][ 8 ][ 5 ][ 4 ]
index:    0    1    2    3    4    5

parent(i)      = (i - 1) / 2
leftChild(i)   = 2i + 1
rightChild(i)  = 2i + 2`,
        },
        {
          kind: 'callout',
          tone: 'why',
          text: 'This is why heaps beat balanced trees for this job: no allocation per node, no pointer chasing, and the whole structure sits in one contiguous block.',
        },
      ],
    },
    {
      id: 'sift',
      title: 'Sift up and sift down',
      blocks: [
        {
          kind: 'para',
          text: 'Both operations restore the heap property after one element is out of place, by moving it along a single root-to-leaf path.',
        },
        {
          kind: 'loop',
          title: 'Insert: sift up',
          init: 'Append the value at the end, `i = size − 1`',
          test: '`i > 0` and `heap[parent] > heap[i]`?',
          cases: [
            {
              when: 'yes',
              then: 'Swap with the parent, `i = (i − 1) / 2`',
            },
          ],
          exit: 'Heap order restored — at most `O(log n)` swaps',
        },
        {
          kind: 'figure',
          height: 228,
          label: 'A value swapping upwards through a heap until its parent is smaller',
          caption: 'Only one path is touched, which is why insert and remove are logarithmic.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">Insert at the end, then swap upwards while the parent is larger</text>
<circle cx="150" cy="46" r="18" class="dg-box" />
<text x="150" y="50.5" class="dg-t" text-anchor="middle">4</text>
<circle cx="90" cy="104" r="18" class="dg-fill" />
<text x="90" y="108.5" class="dg-t" text-anchor="middle">8</text>
<circle cx="210" cy="104" r="18" class="dg-box" />
<text x="210" y="108.5" class="dg-t" text-anchor="middle">6</text>
<circle cx="50" cy="162" r="18" class="dg-box" />
<text x="50" y="166.5" class="dg-t" text-anchor="middle">9</text>
<circle cx="130" cy="162" r="18" class="dg-fill2" />
<text x="130" y="166.5" class="dg-on" text-anchor="middle">2</text>
<path class="dg-thin" d="M150 64 L90 86" />
<path class="dg-thin" d="M150 64 L210 86" />
<path class="dg-thin" d="M90 122 L50 144" />
<path class="dg-thin" d="M90 122 L130 144" />
<text x="130" y="196" class="dg-m" text-anchor="middle">new value</text>
<path class="dg-line" marker-end="url(#ah)" d="M260 104 L320 104" />
<text x="290" y="90" class="dg-s" text-anchor="middle">sift up</text>
<circle cx="450" cy="46" r="18" class="dg-fill2" />
<text x="450" y="50.5" class="dg-on" text-anchor="middle">2</text>
<circle cx="390" cy="104" r="18" class="dg-fill" />
<text x="390" y="108.5" class="dg-t" text-anchor="middle">4</text>
<circle cx="510" cy="104" r="18" class="dg-box" />
<text x="510" y="108.5" class="dg-t" text-anchor="middle">6</text>
<circle cx="350" cy="162" r="18" class="dg-box" />
<text x="350" y="166.5" class="dg-t" text-anchor="middle">9</text>
<circle cx="430" cy="162" r="18" class="dg-box" />
<text x="430" y="166.5" class="dg-t" text-anchor="middle">8</text>
<path class="dg-thin" d="M450 64 L390 86" />
<path class="dg-thin" d="M450 64 L510 86" />
<path class="dg-thin" d="M390 122 L350 144" />
<path class="dg-thin" d="M390 122 L430 144" />
<text x="0" y="216" class="dg-s" text-anchor="start">at most one swap per level, so both sift directions cost O(log n)</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Insert: append at the end, then sift up',
          source: `void push(int value) {
    heap[size] = value;
    int i = size++;
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[parent] <= heap[i]) break;      // property restored
        swap(i, parent);
        i = parent;
    }
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def push(heap: list[int], value: int) -> None:
    heap.append(value)
    i = len(heap) - 1

    while i > 0:
        parent = (i - 1) // 2
        if heap[parent] <= heap[i]:
            break                              # property restored

        heap[i], heap[parent] = heap[parent], heap[i]
        i = parent`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Remove the minimum: move the last element to the root, then sift down',
          source: `int pop() {
    int result = heap[0];
    heap[0] = heap[--size];

    int i = 0;
    while (true) {
        int left = 2 * i + 1, right = left + 1, smallest = i;
        if (left  < size && heap[left]  < heap[smallest]) smallest = left;
        if (right < size && heap[right] < heap[smallest]) smallest = right;
        if (smallest == i) break;
        swap(i, smallest);
        i = smallest;
    }
    return result;
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def pop(heap: list[int]) -> int:
    result = heap[0]
    last = heap.pop()

    if heap:
        heap[0] = last
        i = 0

        while True:
            left, right = 2 * i + 1, 2 * i + 2
            smallest = i

            if left < len(heap) and heap[left] < heap[smallest]:
                smallest = left
            if right < len(heap) and heap[right] < heap[smallest]:
                smallest = right
            if smallest == i:
                break

            heap[i], heap[smallest] = heap[smallest], heap[i]
            i = smallest

    return result`,
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'Sifting down must compare against the **smaller of the two children**. Swapping with the left child unconditionally breaks the property on the right, and the bug only shows on specific inputs.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Every time a timer is added to a game engine or a JavaScript runtime, it is pushed into a priority queue ordered by due time and sifted up to its place; when the earliest one fires, the last element is moved to the root and sifted down. Both are the single-path operations shown here.',
        },
      ],
    },
    {
      id: 'build',
      title: 'Why building a heap is linear',
      blocks: [
        {
          kind: 'para',
          text: 'Inserting `n` elements one at a time is `O(n log n)`. Heapifying an existing array is `O(n)` — a genuinely surprising result with a short explanation.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Start at the last internal node and sift down',
          source: `for (int i = n / 2 - 1; i >= 0; i--) siftDown(i);`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `for i in range(len(a) // 2 - 1, -1, -1):
    sift_down(a, i)

# the standard library does exactly this, in C: heapq.heapify(a)`,
        },
        {
          kind: 'para',
          text: 'Half the nodes are leaves and need no work at all. A quarter sit one level up and sift down at most one step, an eighth at most two, and so on. The total is `n/2 * 0 + n/4 * 1 + n/8 * 2 + ...`, a series that converges to less than `n`.',
        },
        {
          kind: 'diagram',
          art: `level from bottom   nodes     max sift   work
      0 (leaves)      n/2          0         0
      1               n/4          1        n/4
      2               n/8          2        n/4
      3               n/16         3      3n/16
                                          ------
                                total  <   n`,
        },
        {
          kind: 'callout',
          tone: 'why',
          text: 'The intuition: almost all nodes are near the bottom, where sifting is cheap. Sift-**up** would be the opposite — the expensive nodes would be the many leaves — which is exactly why the loop sifts down and runs backwards.',
        },
      ],
    },
    {
      id: 'priority-queue',
      title: 'Priority queues in practice',
      blocks: [
        {
          kind: 'para',
          text:
            'You will rarely implement a heap. What you will do constantly is reach for the one your language provides, and the practical knowledge is about its interface rather than its internals: how to get a maximum out of a structure that gives minimums, and how to order by something other than the value itself.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Min-heap, max-heap, and ordering by a field',
          source: `PriorityQueue<Integer> min = new PriorityQueue<>();                       // min by default
PriorityQueue<Integer> max = new PriorityQueue<>(Comparator.reverseOrder());
PriorityQueue<int[]> byCost = new PriorityQueue<>((a, b) -> a[1] - b[1]);`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `import heapq

heapq.heapify(values)                  # min-heap: the only kind Python has

# max-heap: negate on the way in and on the way out
heapq.heappush(values, -x)
largest = -heapq.heappop(values)

# ordering by a field: push a tuple, smallest field first
heapq.heappush(jobs, (cost, name))`,
        },
        {
          kind: 'table',
          headers: ['Language', 'Default', 'Getting the other one'],
          rows: [
            ['Java', 'min-heap', '`Comparator.reverseOrder()`'],
            ['C++', 'max-heap (`priority_queue`)', '`greater<int>` as the comparator'],
            ['Python', 'min-heap (`heapq`)', 'push negated values, or use a tuple key'],
          ],
        },
        {
          kind: 'para',
          text:
            'One detail causes more trouble than the rest. A heap is not sorted — iterating it gives you no useful order, and only the element at the top is guaranteed to be the extreme. If you need everything in order, you have to pop repeatedly, which is exactly heapsort and costs `O(n log n)`.',
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'Java gives a min-heap and C++ gives a max-heap by default. Getting this backwards is a silent wrong answer rather than a compile error, so state which you want in a comment when you write it.',
        },
        {
          kind: 'decide',
          title: 'Do I need a heap?',
          start: 'You keep wanting “the smallest” or “the largest”.',
          questions: [
            {
              ask: 'Do you need the K largest or most frequent?',
              yes: 'A **min-heap of size K** — evict the smallest when it overflows.',
            },
            {
              ask: 'Do you need a running median?',
              yes: '**Two heaps** — a max-heap low half and a min-heap high half.',
            },
            {
              ask: 'Are you merging K sorted lists?',
              yes: 'A **min-heap of the K front elements**.',
            },
            {
              ask: 'Do you always process the cheapest / earliest next (Dijkstra, scheduling)?',
              yes: 'A **priority queue**.',
            },
          ],
          otherwise: 'You only need the min or max once — a single scan, `O(n)`, beats any heap.',
        },
      ],
    },
    {
      id: 'top-k',
      title: 'Top-K: the counter-intuitive heap choice',
      blocks: [
        {
          kind: 'para',
          text: 'To keep the `k` **largest** elements, use a **min**-heap of size `k`. The root is then the weakest of your current champions, so it is the one to evict when something better arrives.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'K largest elements - O(n log k) time, O(k) space',
          source: `PriorityQueue<Integer> heap = new PriorityQueue<>();   // min-heap
for (int value : a) {
    heap.offer(value);
    if (heap.size() > k) heap.poll();    // drop the smallest champion
}
// the heap now holds the k largest; its root is the kth largest`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `import heapq

# nlargest is the one-liner, and it uses exactly this algorithm:
top = heapq.nlargest(k, a)

# written out:
heap: list[int] = []
for value in a:
    heapq.heappush(heap, value)
    if len(heap) > k:
        heapq.heappop(heap)            # drop the smallest champion`,
        },
        {
          kind: 'compare',
          columns: [
            {
              title: 'Heap of size k',
              points: [
                '`O(n log k)` time, `O(k)` memory.',
                'Works on a stream of unknown length.',
                'Best when `k` is much smaller than `n`.',
              ],
            },
            {
              title: 'Sort, or quickselect',
              points: [
                'Sorting: `O(n log n)`, gives full order.',
                'Quickselect: expected `O(n)`, needs the whole array in memory.',
                'Best when `k` is close to `n`, or the data is already in hand.',
              ],
            },
          ],
        },
        {
          kind: 'check',
          question: 'Why not use a max-heap of size k for the k largest elements?',
          answer: 'The root of a max-heap is the largest, but the element you need to evict is the smallest of the k kept so far — and a max-heap cannot give you that in `O(log k)`. The min-heap puts the eviction candidate exactly where you can reach it.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A "top 10 trending hashtags" feature over a firehose of posts cannot sort everything. It keeps a min-heap of the current ten and evicts the weakest whenever a stronger one arrives — memory fixed at ten entries, however many posts flow past.',
        },
      ],
    },
    {
      id: 'k-way-merge',
      title: 'K-way merge',
      blocks: [
        {
          kind: 'para',
          text: 'Merging `k` sorted lists by scanning all the heads each time is `O(n k)`. A heap holding one candidate per list makes it `O(n log k)`.',
        },
        {
          kind: 'figure',
          height: 196,
          label: 'Three sorted lists feeding a heap of three heads',
          caption: 'The heap only ever holds the current head of each list.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">One node per list in the heap, never every node</text>
<text x="10" y="58" class="dg-s" text-anchor="start">list 1</text>
<rect x="70" y="34" width="48" height="34" rx="4" class="dg-fill" />
<text x="94" y="55.5" class="dg-t" text-anchor="middle">1</text>
<rect x="124" y="34" width="48" height="34" rx="4" class="dg-box" />
<text x="148" y="55.5" class="dg-t" text-anchor="middle">4</text>
<rect x="178" y="34" width="48" height="34" rx="4" class="dg-box" />
<text x="202" y="55.5" class="dg-t" text-anchor="middle">9</text>
<text x="10" y="106" class="dg-s" text-anchor="start">list 2</text>
<rect x="70" y="82" width="48" height="34" rx="4" class="dg-fill" />
<text x="94" y="103.5" class="dg-t" text-anchor="middle">2</text>
<rect x="124" y="82" width="48" height="34" rx="4" class="dg-box" />
<text x="148" y="103.5" class="dg-t" text-anchor="middle">5</text>
<rect x="178" y="82" width="48" height="34" rx="4" class="dg-box" />
<text x="202" y="103.5" class="dg-t" text-anchor="middle">7</text>
<text x="10" y="154" class="dg-s" text-anchor="start">list 3</text>
<rect x="70" y="130" width="48" height="34" rx="4" class="dg-fill" />
<text x="94" y="151.5" class="dg-t" text-anchor="middle">3</text>
<rect x="124" y="130" width="48" height="34" rx="4" class="dg-box" />
<text x="148" y="151.5" class="dg-t" text-anchor="middle">6</text>
<rect x="178" y="130" width="48" height="34" rx="4" class="dg-box" />
<text x="202" y="151.5" class="dg-t" text-anchor="middle">8</text>
<path class="dg-line" marker-end="url(#ah)" d="M240 82 L300 82" />
<rect x="310" y="44" width="110" height="78" rx="6" class="dg-muted" />
<text x="365" y="40" class="dg-m" text-anchor="middle">heap of 3</text>
<text x="365" y="74" class="dg-t" text-anchor="middle">1  2  3</text>
<text x="365" y="100" class="dg-s" text-anchor="middle">smallest on top</text>
<path class="dg-line" marker-end="url(#ah)" d="M430 82 L480 82" />
<rect x="490" y="62" width="110" height="38" rx="6" class="dg-fill2" />
<text x="545" y="85.5" class="dg-on" text-anchor="middle">1</text>
<text x="545" y="116" class="dg-s" text-anchor="middle">then refill from the same list</text>
<text x="0" y="184" class="dg-s" text-anchor="start">k in the heap instead of n, so the merge is O(n log k)</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Merge k sorted lists',
          source: `PriorityQueue<ListNode> heap = new PriorityQueue<>((x, y) -> x.val - y.val);
for (ListNode head : lists) if (head != null) heap.offer(head);

ListNode dummy = new ListNode(0), tail = dummy;
while (!heap.isEmpty()) {
    ListNode node = heap.poll();
    tail.next = node; tail = node;
    if (node.next != null) heap.offer(node.next);   // refill from the same list
}
return dummy.next;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `import heapq

heap = [(head.val, i, head) for i, head in enumerate(lists) if head]
heapq.heapify(heap)                    # i breaks ties: ListNode is not comparable

dummy = ListNode(0)
tail = dummy

while heap:
    _, i, node = heapq.heappop(heap)
    tail.next = node
    tail = node

    if node.next:
        heapq.heappush(heap, (node.next.val, i, node.next))   # refill from the same list

return dummy.next`,
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'The heap never holds more than `k` items — one per list. That invariant is what keeps the log factor at `log k` rather than `log n`, and it is the reason this pattern scales.',
        },
        {
          kind: 'para',
          text: 'The same shape solves "smallest range covering all lists", "kth smallest in a sorted matrix" and merging sorted files that do not fit in memory.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Search engines and log systems merge many sorted lists all the time: results from several index shards, or log lines from many servers each already in time order. A heap holding the head of each list produces the combined, ordered stream.',
        },
      ],
    },
    {
      id: 'two-heaps',
      title: 'Two heaps: the running median',
      blocks: [
        {
          kind: 'para',
          text: 'Keep the smaller half in a max-heap and the larger half in a min-heap. The two roots sit either side of the middle, so the median is available in `O(1)` after each insertion.',
        },
        {
          kind: 'diagram',
          art: `        max-heap (lower half)      min-heap (upper half)
             [ 5 ]  <- root              root ->  [ 8 ]
            /     \\                              /    \\
        [ 2 ]   [ 4 ]                        [ 9 ]  [ 12 ]

sizes equal        -> median = (5 + 8) / 2
lower has one more -> median = 5`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Insert, then rebalance so the sizes differ by at most one',
          source: `void add(int value) {
    lower.offer(value);                  // max-heap
    upper.offer(lower.poll());           // move the largest of the lower half up
    if (upper.size() > lower.size()) lower.offer(upper.poll());
}

double median() {
    return lower.size() > upper.size() ? lower.peek() : (lower.peek() + upper.peek()) / 2.0;
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `import heapq


def add(value: int) -> None:
    heapq.heappush(lower, -value)                      # lower is a max-heap, negated
    heapq.heappush(upper, -heapq.heappop(lower))       # move its largest up

    if len(upper) > len(lower):
        heapq.heappush(lower, -heapq.heappop(upper))


def median() -> float:
    if len(lower) > len(upper):
        return float(-lower[0])
    return (-lower[0] + upper[0]) / 2`,
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why push through the other heap',
          text: 'Adding to `lower` and immediately moving its maximum to `upper` guarantees the two halves stay correctly partitioned without comparing against the current median. It is one extra `O(log n)` move that removes a whole family of edge cases.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A ride-hailing app showing the median fare in your area as trips complete, or a monitoring dashboard showing median response time live, needs the middle of a stream that never stops. Two heaps keep that median ready after every new value.',
        },
      ],
    },
    {
      id: 'scheduling',
      title: 'Scheduling and interval problems',
      blocks: [
        {
          kind: 'para',
          text: 'A heap is the standard partner for a sorted sweep: sort by start time, and use a heap keyed on end time to know what has finished.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Minimum meeting rooms - heap of end times',
          source: `Arrays.sort(intervals, (x, y) -> x[0] - y[0]);
PriorityQueue<Integer> ends = new PriorityQueue<>();

for (int[] interval : intervals) {
    if (!ends.isEmpty() && ends.peek() <= interval[0]) ends.poll();   // a room freed up
    ends.offer(interval[1]);
}
return ends.size();   // rooms needed at peak`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `import heapq

intervals.sort(key=lambda x: x[0])
ends: list[int] = []

for start, end in intervals:
    if ends and ends[0] <= start:
        heapq.heappop(ends)            # a room freed up
    heapq.heappush(ends, end)

return len(ends)                       # rooms needed at peak`,
        },
        {
          kind: 'table',
          headers: ['Problem', 'Heap holds'],
          rows: [
            ['Meeting rooms', 'end times of ongoing meetings'],
            ['Task scheduler with cooldown', 'remaining counts, most frequent first'],
            ['CPU / process scheduling', 'jobs ordered by priority or shortest remaining time'],
            ['Dijkstra shortest paths', 'frontier nodes keyed by tentative distance'],
            ['Huffman coding', 'the two least frequent symbols'],
            ['Connect ropes at minimum cost', 'the two shortest ropes'],
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'Heaps appear again in the graphs chapter as the engine inside Dijkstra and Prim. Recognising "I repeatedly need the current minimum" is the trigger in all of these.',
        },
      ],
    },
  ],
  keyTakeaways: [
    'A heap maintains only enough order to expose the extreme element, which is why updates are cheap.',
    'Completeness lets it live in a flat array: parent `(i-1)/2`, children `2i+1` and `2i+2`.',
    'Insert sifts up, remove sifts down — both along one root-to-leaf path, `O(log n)`.',
    'Building from an array is `O(n)` because almost all nodes are leaves with no work.',
    'For the k largest, keep a min-heap of size k so the eviction candidate is at the root.',
    'K-way merge keeps one candidate per list, giving `O(n log k)`.',
    'Two heaps split the data at the median and keep it available in `O(1)`.',
    'Sort by start, heap on end is the standard interval-scheduling combination.',
  ],
};
