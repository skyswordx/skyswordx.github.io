---
title: 数据结构与哈希链表
canonical_id: data-structure-linked-hashmap
categories:
  - "[[数据结构]]"
tags:
  - 数据结构
  - Python
created: 2026-12-20
date: 2026-12-20
lastmod: 2026-12-20
topics: []
---
# 数据结构-哈希链表

哈希链表应用于 LRU 这种最近最少使用缓存里面，比如用于 vLLM 显存块的前缀缓存池，或者 SGLang 的缓存淘汰。

哈希链表本质上就是用哈希表和双向链表两套地址映射去实现堆内同一链式节点的增删改查。

同一个链式节点，应该要去声明它有前后两个指针，也有 key 跟 value 属性，其中这个 key 是和跟哈希表的键是共用的，而这个 value 属性才是我们真正关心的数值属性，这个链式节点本身的地址则是作为哈希表的值。

然后这些节点也统一放到了堆上，相当于它可以通过哈希表的键去得到这个节点在堆上的地址，也可以通过它自身的这个前后双向指针和头尾指针去得到其他节点的地址。

这样可以用哈希表直接的键值映射，把传统双向链表找到特定节点所需要的 $O(N)$ 复杂度降低到 $O(1)$

它如果要用来实现 LRU 的业务需求（最近被访问到的缓存以及新加入的缓存一定在链表的最后面）

其实只需要利用双向链表的任意位置摘除和尾部插入这两个接口，力扣原题 [146. LRU 缓存](https://leetcode.cn/problems/lru-cache/)

```python
class Node:
    def __init__(self, key=0, val=0):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}

        self.head = Node()
        self.tail = Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def remove_node(self, node: Node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def append_node(self, node: Node):
        node.prev = self.tail.prev
        self.tail.prev.next = node

        node.next = self.tail
        self.tail.prev = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self.remove_node(node)
        self.append_node(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            node = self.cache[key]
            node.val = value
            self.remove_node(node)
            self.append_node(node)
        else:
            if len(self.cache) >= self.capacity:
                oldest = self.head.next
                self.remove_node(oldest)
                del self.cache[oldest.key]
            node = Node(key, value)
            self.append_node(node)
            self.cache[key] = node
```

写这道题时有几个容易踩坑的细节。

1. 插入新节点时必须先写 `node = Node(key, value)` 拿到新对象在堆里的首地址并存在栈变量 `node` 中，再依次执行 `self.append_node(node)` 和 `self.cache[key] = node`。正因为两行传入的是同一个栈变量 `node`，链表和哈希表才都拿到了同一份堆地址；如果直接写成 `self.append_node(Node(key, value))` 和 `self.cache[key] = value`，哈希表里存的是裸整数而不是节点地址，两边会彻底脱节。
2. `append_node` 里必须先用 `self.tail.prev` 连好新节点的前驱和原尾节点的后继，最后再改写 `self.tail.prev = node`。一旦提前覆盖 `self.tail.prev`，就会丢失原始尾节点的地址。
3. `remove_node` 只负责修改前后邻居的指针把节点摘出来，不能顺手把 `node.key` 或 `node.val` 置为 `None`。因为刷新热度时会紧接着把同一个节点重新插回队尾，淘汰最老节点后也要读取 `oldest.key` 去执行 `del self.cache[oldest.key]` 同步清理哈希表。
4. 在 `put` 的淘汰分支里，超容判断必须结合实际插入时机写准（插入前判断 `len(self.cache) >= self.capacity`，或插入后判断 `> self.capacity`），并且淘汰 `self.head.next` 时必须同步删除链表节点与 `self.cache` 中的对应键，否则 `get` 仍会从哈希表查出已淘汰的残留节点。
5. 如果纯用带头尾哨兵的双链表做遍历，循环终止条件必须是 `tmp != self.tail` 而非 `tmp != None`，因为尾哨兵节点默认 `key = 0`，题目允许真实键为 `0`，写成 `!= None` 会误把哨兵当作真实数据摘除。


