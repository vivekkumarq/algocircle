import { Chapter } from '../../core/models/chapter.models';

export const LINKED_LISTS: Chapter = {
  slug: 'linked-lists',
  title: 'Linked Lists',
  shortTitle: 'Linked Lists',
  level: 'Core',
  order: 13,
  stage: 'linked-lists',
  readingMinutes: 26,
  definition: {
    heading: 'What a linked list is',
    text:
      'A **linked list** is a chain of nodes, each holding a value and a reference to the next node. Nothing is contiguous, so there is no index arithmetic: reaching position `k` means walking `k` links, which is `O(n)`. In exchange, inserting or removing a node costs `O(1)` once you hold the node before it — the opposite trade to an array.',
  },
  summary:
    'Pointer surgery: reversing, finding the middle, detecting cycles and rebuilding lists without losing a reference. The clearest test of whether you can reason precisely about references.',
  objectives: [
    'Say when a linked list beats an array and when it does not',
    'Reverse a list iteratively without losing the rest of it',
    'Use fast and slow pointers for the middle, the nth from the end and cycles',
    'Use a dummy head to remove every special case at the front',
    'Design an LRU cache from a hash map and a doubly linked list',
  ],
  prerequisites: ['recursion'],
  sections: [
    {
      id: 'structure',
      title: 'What a linked list is',
      blocks: [
        {
          kind: 'callout',
          tone: 'note',
          title: 'In plain words',
          text: 'Instead of a row of boxes side by side, imagine a chain where each box holds an arrow pointing at the next one. Rearranging the chain is easy; finding the tenth box is not.',
        },
        {
          kind: 'para',
          text: 'A linked list is a chain of nodes. Each node holds a value and a reference to the next node. There is no contiguous block and no index arithmetic — the only way to reach the fifth element is to walk through the first four.',
        },
        {
          kind: 'diagram',
          caption: 'Nodes can live anywhere in memory; the links are what impose the order.',
          art: `head
 |
 v
[ 3 | * ] --> [ 7 | * ] --> [ 1 | * ] --> [ 9 | / ]
                                            null`,
        },
        {
          kind: 'code',
          language: 'java',
          source: `class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `class ListNode:
    __slots__ = ('val', 'next')

    def __init__(self, val: int, next: 'ListNode | None' = None) -> None:
        self.val = val
        self.next = next`,
        },
        {
          kind: 'table',
          caption: 'Every difference from an array follows from "no contiguous block".',
          headers: ['Operation', 'Array', 'Linked list'],
          rows: [
            ['Access by index', '`O(1)`', '`O(n)`'],
            ['Insert or delete at the front', '`O(n)`', '`O(1)`'],
            ['Insert or delete after a known node', '`O(n)`', '`O(1)`'],
            ['Search by value', '`O(n)`', '`O(n)`'],
            ['Memory per element', 'just the value', 'value plus a reference'],
            ['Cache behaviour', 'excellent', 'poor — nodes are scattered'],
          ],
        },
        {
          kind: 'callout',
          tone: 'trap',
          title: 'Linked lists are rarer in practice than in interviews',
          text: 'A dynamic array beats a linked list for most real workloads, because pointer chasing defeats the cache. Lists earn their place when you hold a reference to the node itself and splice in `O(1)` — which is exactly what an LRU cache needs.',
        },
      ],
    },
    {
      id: 'traversal',
      title: 'Traversal and the golden rule',
      blocks: [
        {
          kind: 'para',
          text:
            'Walking a list is the loop everything else is built from, and it has exactly one hazard: you are standing on the only thing holding the rest of the chain. An array lets you revisit `a[i - 1]` whenever you like; a list does not. Once you overwrite a `next` pointer, whatever it referred to is unreachable unless you saved it first.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'The loop you will write a hundred times',
          source: `for (ListNode node = head; node != null; node = node.next) {
    visit(node.val);
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `node = head
while node:
    visit(node.val)
    node = node.next`,
        },
        {
          kind: 'figure',
          height: 160,
          label: 'Four list nodes joined by next pointers, ending at null',
          caption: 'Nothing is contiguous, so the only way to element k is to walk there.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="20" class="dg-s" text-anchor="start">A list is only reachable one link at a time</text>
<rect x="40" y="52" width="92" height="44" rx="6" class="dg-fill" />
<text x="86" y="78.5" class="dg-t" text-anchor="middle">3</text>
<text x="86" y="112" class="dg-m" text-anchor="middle">head</text>
<path class="dg-line" marker-end="url(#ah)" d="M132 74 L164 74" />
<rect x="170" y="52" width="92" height="44" rx="6" class="dg-box" />
<text x="216" y="78.5" class="dg-t" text-anchor="middle">7</text>
<text x="216" y="112" class="dg-m" text-anchor="middle"></text>
<path class="dg-line" marker-end="url(#ah)" d="M262 74 L294 74" />
<rect x="300" y="52" width="92" height="44" rx="6" class="dg-box" />
<text x="346" y="78.5" class="dg-t" text-anchor="middle">1</text>
<text x="346" y="112" class="dg-m" text-anchor="middle"></text>
<path class="dg-line" marker-end="url(#ah)" d="M392 74 L424 74" />
<rect x="430" y="52" width="92" height="44" rx="6" class="dg-box" />
<text x="476" y="78.5" class="dg-t" text-anchor="middle">9</text>
<text x="476" y="112" class="dg-m" text-anchor="middle"></text>
<path class="dg-line" marker-end="url(#ah)" d="M522 74 L560 74" />
<text x="580" y="79" class="dg-s" text-anchor="start">null</text>
<path class="dg-thin" d="M40 114 q0 6 6 6 H275 q6 0 6 6 q0 -6 6 -6 H516 q6 0 6 -6" />
<text x="281" y="140" class="dg-m" text-anchor="middle">reaching position k costs k steps — there is no a[k]</text>`,
        },
        {
          kind: 'para',
          text:
            'This is why list code looks so repetitive — save, rewire, advance, in that order every time. The discipline is not stylistic. Swapping the first two lines is the single most common way to lose half a list, and because the program keeps running and simply produces a shorter list, it is easy to miss.',
        },
        {
          kind: 'callout',
          tone: 'key',
          title: 'Never lose the rest of the list',
          text: 'Before you overwrite `node.next`, save it. Reassigning a link without keeping the tail somewhere is how the remainder of the list becomes unreachable — the single most common linked-list bug.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Wrong, then right',
          source: `// WRONG: the rest of the list is gone the moment next is overwritten
node.next = previous;
node = node.next;          // this now walks backwards

// RIGHT: save first
ListNode ahead = node.next;
node.next = previous;
node = ahead;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `# WRONG: the rest of the list is gone the moment next is overwritten
node.next = previous
node = node.next            # this now walks backwards

# RIGHT: save first
ahead = node.next
node.next = previous
node = ahead`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A music player\'s "next track" button follows a pointer from the current song to the next one. It never needs the playlist\'s length or an index — just where it is now and what comes after.',
        },
      ],
    },
    {
      id: 'reversal',
      title: 'Reversing a list',
      blocks: [
        {
          kind: 'para',
          text: 'Reversal is the canonical linked-list exercise, and it is three pointers moving in lockstep: what came before, where you are, and what comes next.',
        },
        {
          kind: 'loop',
          title: 'Reverse a linked list in place',
          init: '`prev = null`, `cur = head`',
          test: '`cur ≠ null`?',
          step: 'Save `next = cur.next` before breaking the link',
          cases: [
            {
              when: 'rewire',
              then: '`cur.next = prev`, then `prev = cur`, `cur = next`',
            },
          ],
          exit: '`prev` is the new head',
        },
        {
          kind: 'visual',
          name: 'linked-reverse',
          caption:
            'One link flips per step. Watch the arrow directions, not the boxes.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Iterative reversal - O(n) time, O(1) space',
          source: `ListNode previous = null, current = head;
while (current != null) {
    ListNode ahead = current.next;   // save
    current.next = previous;         // flip
    previous = current;              // advance both
    current = ahead;
}
return previous;                     // the old tail is the new head`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `previous, current = None, head

while current:
    ahead = current.next        # save
    current.next = previous     # flip
    previous = current          # advance both
    current = ahead

return previous                 # the old tail is the new head`,
        },
        {
          kind: 'diagram',
          caption: 'One link flips per iteration; previous trails behind current.',
          art: `start:   null   1 -> 2 -> 3 -> null
          prev  cur

step 1:  null <- 1   2 -> 3 -> null
               prev  cur

step 2:  null <- 1 <- 2   3 -> null
                    prev  cur

end:     null <- 1 <- 2 <- 3
                          prev = new head`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Recursive reversal - elegant, but O(n) stack',
          source: `ListNode reverse(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverse(head.next);   // trust: the rest is reversed
    head.next.next = head;                   // make the next node point back
    head.next = null;                        // and cut the old forward link
    return newHead;
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def reverse(head: ListNode | None) -> ListNode | None:
    if head is None or head.next is None:
        return head

    new_head = reverse(head.next)   # trust: the rest is reversed
    head.next.next = head           # make the next node point back
    head.next = None                # and cut the old forward link
    return new_head`,
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'The recursive version uses `O(n)` stack space, so it overflows on a list of a million nodes. Mention that trade-off rather than presenting it as strictly better because it is shorter.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Mark-and-sweep garbage collectors use pointer reversal (the Deutsch-Schorr-Waite algorithm) to walk very deep object graphs without a stack: each pointer is flipped to point back at its parent on the way down and flipped back on the way up — list reversal, applied to memory itself.',
        },
      ],
    },
    {
      id: 'fast-slow',
      title: 'Fast and slow pointers',
      blocks: [
        {
          kind: 'para',
          text: 'You usually do not know the length, and computing it costs a whole extra pass. Two pointers at different speeds answer positional questions in one pass.',
        },
        {
          kind: 'figure',
          height: 165,
          label: 'A list with a slow pointer at position three and a fast pointer at position six',
          caption: 'One pointer moves twice as fast; the gap between them is the whole trick.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<rect x="30" y="66" width="56" height="40" rx="6" class="dg-box" />
<text x="58" y="90.5" class="dg-t" text-anchor="middle">a</text>
<path class="dg-line" marker-end="url(#ah)" d="M86 86 L96 86" />
<rect x="100" y="66" width="56" height="40" rx="6" class="dg-box" />
<text x="128" y="90.5" class="dg-t" text-anchor="middle">b</text>
<path class="dg-line" marker-end="url(#ah)" d="M156 86 L166 86" />
<rect x="170" y="66" width="56" height="40" rx="6" class="dg-box" />
<text x="198" y="90.5" class="dg-t" text-anchor="middle">c</text>
<path class="dg-line" marker-end="url(#ah)" d="M226 86 L236 86" />
<rect x="240" y="66" width="56" height="40" rx="6" class="dg-fill" />
<text x="268" y="90.5" class="dg-t" text-anchor="middle">d</text>
<path class="dg-line" marker-end="url(#ah)" d="M296 86 L306 86" />
<rect x="310" y="66" width="56" height="40" rx="6" class="dg-box" />
<text x="338" y="90.5" class="dg-t" text-anchor="middle">e</text>
<path class="dg-line" marker-end="url(#ah)" d="M366 86 L376 86" />
<rect x="380" y="66" width="56" height="40" rx="6" class="dg-box" />
<text x="408" y="90.5" class="dg-t" text-anchor="middle">f</text>
<path class="dg-line" marker-end="url(#ah)" d="M436 86 L446 86" />
<rect x="450" y="66" width="56" height="40" rx="6" class="dg-fill2" />
<text x="478" y="90.5" class="dg-on" text-anchor="middle">g</text>
<path class="dg-line" marker-end="url(#ah)" d="M506 86 L516 86" />
<rect x="520" y="66" width="56" height="40" rx="6" class="dg-box" />
<text x="548" y="90.5" class="dg-t" text-anchor="middle">h</text>
<text x="268" y="50" class="dg-m" text-anchor="middle">slow</text>
<text x="478" y="50" class="dg-m" text-anchor="middle">fast</text>
<path class="dg-line" marker-end="url(#ah)" d="M268 56 L268 64" />
<path class="dg-line" marker-end="url(#ah)" d="M478 56 L478 64" />
<text x="30" y="132" class="dg-s" text-anchor="start">slow has taken 3 steps, fast has taken 6 — twice as many</text>
<text x="30" y="150" class="dg-s" text-anchor="start">when fast runs off the end, slow is exactly halfway</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Middle of the list',
          source: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}
return slow;   // for even length this is the second middle`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `slow = fast = head

while fast and fast.next:
    slow = slow.next
    fast = fast.next.next

return slow      # for even length this is the second middle`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Nth node from the end - open a gap of n, then move together',
          source: `ListNode lead = head;
for (int i = 0; i < n; i++) lead = lead.next;

ListNode trail = head;
while (lead != null) { lead = lead.next; trail = trail.next; }
return trail;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `lead = head
for _ in range(n):
    lead = lead.next

trail = head
while lead:
    lead = lead.next
    trail = trail.next

return trail`,
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'For even-length lists, `slow` ends on the second of the two middles. If you need the first, start `fast` at `head.next`, or stop when `fast.next.next` is null. Decide which you want before writing the loop.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Sorting a linked list with merge sort needs its middle, and nothing tells you the length. Fast and slow pointers find the split point in one pass, which is why this trick sits inside most linked-list sort implementations.',
        },
      ],
    },
    {
      id: 'cycles',
      title: 'Cycle detection, and where the cycle starts',
      blocks: [
        {
          kind: 'para',
          text: 'If a list has a loop, a pointer moving two steps per iteration must eventually land on one moving a single step — the gap between them changes by exactly one each round, so it cannot skip over zero.',
        },
        {
          kind: 'visual',
          name: 'fast-slow',
          caption: 'Watch the gap close by one node per round, then the second phase walk both pointers to the entry.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: "Floyd's cycle detection",
          source: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
}
return false;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `slow = fast = head

while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:
        return True

return False`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Finding the entry point of the cycle',
          source: `// after they meet:
ListNode probe = head;
while (probe != slow) { probe = probe.next; slow = slow.next; }
return probe;   // the first node of the cycle`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `# after they meet:
probe = head
while probe is not slow:
    probe = probe.next
    slow = slow.next

return probe     # the first node of the cycle`,
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why resetting to the head works',
          text: 'Let `a` be the distance from head to the cycle entry and `b` the distance from the entry to the meeting point. When they meet, the fast pointer has travelled exactly twice the slow one, and the arithmetic reduces to: the distance from the head to the entry equals the distance from the meeting point to the entry, going forward. So two pointers moving one step each meet precisely at the entry.',
        },
        {
          kind: 'diagram',
          art: `head --a--> [entry] --b--> [meet]
                ^              |
                +------ c -----+

a = c  (mod cycle length), which is why both walkers arrive together`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Tortoise-and-hare cycle detection (Floyd\'s algorithm) is used well beyond lists: Pollard\'s rho integer factorisation finds a repeating value in a pseudo-random sequence with exactly this trick, and it is a standard way to detect loops in any "follow the next pointer" data.',
        },
      ],
    },
    {
      id: 'dummy',
      title: 'The dummy head',
      blocks: [
        {
          kind: 'para',
          text: 'Operations at the front of a list need special handling — unless you create a fake node in front of it. Then the real head is just "the node after the dummy", and every case becomes the general case.',
        },
        {
          kind: 'figure',
          height: 205,
          label: 'The same removal with and without a dummy head node',
          caption: 'The dummy exists so the head is not a special case.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">Without a dummy: removing the head is a special case</text>
<rect x="120" y="30" width="84" height="38" rx="6" class="dg-muted" />
<text x="162" y="53.5" class="dg-t" text-anchor="middle">7</text>
<path class="dg-line" marker-end="url(#ah)" d="M204 49 L234 49" />
<rect x="240" y="30" width="84" height="38" rx="6" class="dg-box" />
<text x="282" y="53.5" class="dg-t" text-anchor="middle">3</text>
<path class="dg-line" marker-end="url(#ah)" d="M324 49 L354 49" />
<rect x="360" y="30" width="84" height="38" rx="6" class="dg-box" />
<text x="402" y="53.5" class="dg-t" text-anchor="middle">9</text>
<text x="60" y="54" class="dg-m" text-anchor="start">head</text>
<path class="dg-line" marker-end="url(#ah)" d="M104 49 L116 49" />
<text x="162" y="86" class="dg-s" text-anchor="middle">head must move</text>
<text x="0" y="124" class="dg-s" text-anchor="start">With a dummy: every node has a previous, so there is one rule</text>
<rect x="24" y="136" width="68" height="38" rx="6" class="dg-fill" />
<text x="58" y="159.5" class="dg-t" text-anchor="middle">dummy</text>
<path class="dg-line" marker-end="url(#ah)" d="M92 155 L116 155" />
<rect x="120" y="136" width="84" height="38" rx="6" class="dg-muted" />
<text x="162" y="159.5" class="dg-t" text-anchor="middle">7</text>
<path class="dg-line" marker-end="url(#ah)" d="M204 155 L234 155" />
<rect x="240" y="136" width="84" height="38" rx="6" class="dg-box" />
<text x="282" y="159.5" class="dg-t" text-anchor="middle">3</text>
<path class="dg-line" marker-end="url(#ah)" d="M324 155 L354 155" />
<rect x="360" y="136" width="84" height="38" rx="6" class="dg-box" />
<text x="402" y="159.5" class="dg-t" text-anchor="middle">9</text>
<path class="dg-line" marker-end="url(#ah)" d="M58 136 Q154 102 250 136" />
<text x="154" y="100" class="dg-s" text-anchor="middle"></text>
<text x="300" y="192" class="dg-s" text-anchor="middle">return dummy.next — correct even when the first node went</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Remove every node with a given value, with no front special case',
          source: `ListNode dummy = new ListNode(0);
dummy.next = head;

ListNode previous = dummy;
while (previous.next != null) {
    if (previous.next.val == target) previous.next = previous.next.next;
    else                             previous = previous.next;
}
return dummy.next;   // correct even if the original head was removed`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `dummy = ListNode(0, head)

previous = dummy
while previous.next:
    if previous.next.val == target:
        previous.next = previous.next.next
    else:
        previous = previous.next

return dummy.next   # correct even if the original head was removed`,
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'Any time a problem involves deleting, inserting or merging at the front, start with a dummy node. It removes a branch, an edge case, and a class of null-pointer bugs — and it costs one allocation.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Merging two sorted lists - two pointers, one dummy',
          source: `ListNode dummy = new ListNode(0), tail = dummy;
while (a != null && b != null) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else                { tail.next = b; b = b.next; }
    tail = tail.next;
}
tail.next = (a != null) ? a : b;   // attach whatever remains
return dummy.next;`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `dummy = ListNode(0)
tail = dummy

while a and b:
    if a.val <= b.val:
        tail.next, a = a, a.next
    else:
        tail.next, b = b, b.next
    tail = tail.next

tail.next = a or b      # attach whatever remains
return dummy.next`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'The Linux kernel\'s linked lists are circular with a sentinel head node, for exactly the reason given here: inserting and deleting at the front or the back need no special cases, which matters in code that runs millions of times a second.',
        },
      ],
    },
    {
      id: 'sorting',
      title: 'Sorting a linked list',
      blocks: [
        {
          kind: 'para',
          text: 'Merge sort is the natural fit. Splitting is `O(1)` once you have the middle, merging is the routine above, and — unlike arrays — no auxiliary array is needed, so the extra space is only the recursion stack.',
        },
        {
          kind: 'figure',
          height: 262,
          label: 'A four-node list split in half, each half sorted, then merged',
          caption: 'Merge sort, because splitting a list is cheap and random access is not.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">Split at the middle, sort each half, then merge</text>
<rect x="210" y="30" width="200" height="34" rx="6" class="dg-fill" />
<text x="310" y="51.5" class="dg-t" text-anchor="middle">4 → 2 → 1 → 3</text>
<path class="dg-line" marker-end="url(#ah)" d="M280 64 L190 92" />
<path class="dg-line" marker-end="url(#ah)" d="M340 64 L430 92" />
<rect x="110" y="94" width="160" height="34" rx="6" class="dg-box" />
<text x="190" y="115.5" class="dg-t" text-anchor="middle">4 → 2</text>
<rect x="350" y="94" width="160" height="34" rx="6" class="dg-box" />
<text x="430" y="115.5" class="dg-t" text-anchor="middle">1 → 3</text>
<path class="dg-line" marker-end="url(#ah)" d="M190 128 L190 152" />
<path class="dg-line" marker-end="url(#ah)" d="M430 128 L430 152" />
<rect x="110" y="154" width="160" height="34" rx="6" class="dg-box" />
<text x="190" y="175.5" class="dg-t" text-anchor="middle">2 → 4</text>
<rect x="350" y="154" width="160" height="34" rx="6" class="dg-box" />
<text x="430" y="175.5" class="dg-t" text-anchor="middle">1 → 3</text>
<path class="dg-line" marker-end="url(#ah)" d="M190 188 L280 214" />
<path class="dg-line" marker-end="url(#ah)" d="M430 188 L340 214" />
<rect x="210" y="216" width="200" height="34" rx="6" class="dg-fill2" />
<text x="310" y="237.5" class="dg-on" text-anchor="middle">1 → 2 → 3 → 4</text>`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'O(n log n) time, O(log n) stack',
          source: `ListNode sort(ListNode head) {
    if (head == null || head.next == null) return head;

    ListNode slow = head, fast = head.next;          // note: fast starts ahead
    while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }

    ListNode second = slow.next;
    slow.next = null;                                 // cut into two lists

    return merge(sort(head), sort(second));
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def sort(head: ListNode | None) -> ListNode | None:
    if head is None or head.next is None:
        return head

    slow, fast = head, head.next          # note: fast starts ahead
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

    second = slow.next
    slow.next = None                      # cut into two lists

    return merge(sort(head), sort(second))`,
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'Starting `fast` at `head.next` matters here: it makes `slow` stop on the **first** middle, so a two-node list splits into one and one. Starting both at `head` splits it into zero and two, and the recursion never terminates.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Sorting a large file of records that you can only read front to back — a tape backup historically, or a log on disk today — is merge sort on a list: split, sort the halves, merge by walking both in order.',
        },
      ],
    },
    {
      id: 'lru',
      title: 'LRU cache: where linked lists genuinely win',
      blocks: [
        {
          kind: 'para',
          text: 'A cache with a capacity that evicts the least recently used entry needs `O(1)` lookup **and** `O(1)` reordering. Neither structure can do both alone; together they can.',
        },
        {
          kind: 'compare',
          columns: [
            {
              title: 'Hash map gives you',
              points: [
                'Find an entry by key in `O(1)`.',
                'But no notion of recency order.',
              ],
            },
            {
              title: 'Doubly linked list gives you',
              points: [
                'Move a node to the front in `O(1)` — if you hold the node.',
                'But finding a node by key is `O(n)`.',
              ],
            },
          ],
        },
        {
          kind: 'diagram',
          caption: 'The map stores keys to nodes; the list stores recency. Each fixes the other one\'s weakness.',
          art: `map: key -> node

 head (most recent)                       tail (least recent)
  [ A ] <-> [ D ] <-> [ C ] <-> [ B ]
                                  ^ evict from here`,
        },
        {
          kind: 'steps',
          items: [
            { title: 'get(key)', text: 'Look up the node in the map, unlink it, push it to the front, return its value.' },
            { title: 'put(key, value)', text: 'If present, update and move to the front. Otherwise insert at the front and add it to the map.' },
            { title: 'Evict', text: 'If the size now exceeds capacity, remove the tail node and delete its key from the map.' },
          ],
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why the list must be doubly linked',
          text: 'Unlinking a node in `O(1)` requires knowing its predecessor. In a singly linked list you would have to walk from the head to find it, which makes the whole operation `O(n)` and defeats the design.',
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
            'Linked-list bugs cluster in the same few places: the empty list, a list of one, the head itself, and the moment a pointer is overwritten. Before you call one finished, walk it through a two-node example by hand — most of these questions answer themselves on a drawing.',
        },
        {
          kind: 'list',
          ordered: true,
          items: [
            'Did I save `next` before overwriting a link?',
            'Would a dummy head remove my front-of-list special case?',
            'Have I tested an empty list, one node and two nodes?',
            'Are all my null checks in the right order — `fast != null && fast.next != null`?',
            'For even lengths, which middle do I actually want?',
            'Does my recursion depth match the list length, and can the stack take it?',
            'Did I leave a dangling `next` that should have been set to null?',
          ],
        },
        {
          kind: 'check',
          question: 'Why is `while (fast != null && fast.next != null)` written in that order?',
          answer: 'Short-circuit evaluation. If `fast` is null, the second test never runs. Reversing the order dereferences null and throws on the very first even-length list you try.',
        },
        {
          kind: 'decide',
          title: 'Which linked-list technique?',
          start: 'A linked-list problem in front of you.',
          questions: [
            {
              ask: 'Do you need the middle, a cycle, or the k-th node from the end?',
              yes: '**Fast and slow pointers**.',
            },
            {
              ask: 'Might the head itself change (delete at the front, merging, partitioning)?',
              yes: 'A **dummy head** node.',
            },
            {
              ask: 'Do you need to reverse all or part of it?',
              yes: '**Three pointers**: `prev`, `cur`, `next`.',
            },
            {
              ask: 'Do you need lookup by key and `O(1)` move-to-front?',
              yes: '**Hash map + doubly linked list** — the LRU cache.',
            },
          ],
          otherwise: 'A plain traversal: `while (cur != null) cur = cur.next`.',
        },
      ],
    },
  ],
  keyTakeaways: [
    'No contiguous block means `O(n)` access but `O(1)` splicing once you hold the node.',
    'Save `next` before overwriting a link, or the rest of the list is unreachable.',
    'Reversal is three pointers: previous, current, and the saved node ahead.',
    'Fast and slow pointers give the middle, the nth from the end and cycle detection in one pass.',
    'After a cycle meeting, walking one pointer from the head finds the entry.',
    'A dummy head removes every front-of-list special case.',
    'Merge sort suits lists: splitting is cheap and no auxiliary array is needed.',
    'Hash map plus doubly linked list is the standard `O(1)` LRU cache design.',
  ],
};
