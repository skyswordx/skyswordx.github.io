---
title: 数据结构与环形数组
canonical_id: data-structure-circular-array
categories:
  - "[[数据结构]]"
tags:
  - 数据结构
created: 2026-12-19
date: 2026-12-19
lastmod: 2026-12-19
topics: []
---
# 数据结构-环形数组

环形数组的应用场景其实挺广泛的，有用在嵌入式串口缓冲区、也有用在强化学习的经验回放池、系统的 DMA 接收缓存等等里面。

这里的环形其实是指逻辑上是环形。利用了左闭右开的区间 `[start, end)` 指针和非负周期性取模的循环群 `(x - 1 + N) % N` 这两个特性形成一个逻辑环。
- `x - 1` 因为有可能有数组越界风险，所以要加上一个 `N` 变成非负数去做取模。
- `(x - 1 + N) % N` 这个群的结果只能是 `0...N-1` 一共 `N` 个数。

为什么编程语言的标准库中提供的动态数组容器底层并没有用环形数组技巧？虽然可以做到 $O(1)$ 的时间复杂度内增删数组的头部元素。但是逻辑上的环状连续是双刃剑，
- 也可能带来逻辑上连续的一段数据在物理内存的实际不连续，不适用于要求连续内存的底层接口指令集加速。
- 或者每次增删改查都需要 CPU 多算几个取模增加了总命令的指令周期开销，而实际上数组被随机读取和顺序遍历的频次远高于头部增删，有点得不偿失。

下面贴一段参考 labuladong 的 Python 实现代码作为对照。

```python
class CycleArray:
    def __init__(self, capacity=1):
        self.capacity = capacity
        # 因为 Python 支持直接创建泛型数组，所以不需要类型转换
        self.arr = [None] * capacity
        # start 指向第一个有效元素的索引，闭区间
        self.start = 0
        # 切记 end 是一个开区间，
        # 即 end 指向最后一个有效元素的下一个位置索引
        self.end = 0
        self.count = 0

    # 自动扩缩容辅助函数
    def resize(self, new_capacity):
        # 创建新的数组
        new_arr = [None] * new_capacity
        # 将旧数组的元素复制到新数组中
        for i in range(self.count):
            new_arr[i] = self.arr[(self.start + i) % self.capacity]
        self.arr = new_arr
        # 重置 start 和 end 指针
        self.start = 0
        self.end = self.count % new_capacity
        self.capacity = new_capacity

    # 在数组头部添加元素，时间复杂度 O(1)
    def add_first(self, val):
        # 当数组满时，扩容为原来的两倍
        if self.is_full():
            self.resize(self.capacity * 2)
        # 因为 start 是闭区间，所以先左移，再赋值
        self.start = (self.start - 1 + self.capacity) % self.capacity
        self.arr[self.start] = val
        self.count += 1

    # 删除数组头部元素，时间复杂度 O(1)
    def remove_first(self):
        if self.is_empty():
            raise Exception("Array is empty")
        # 因为 start 是闭区间，所以先赋值，再右移
        val = self.arr[self.start]
        self.arr[self.start] = None
        self.start = (self.start + 1) % self.capacity
        self.count -= 1
        # 如果数组元素数量减少到原大小的四分之一，则减小数组大小为一半
        if self.count > 0 and self.count == self.capacity // 4:
            self.resize(self.capacity // 2)
        return val

    # 在数组尾部添加元素，时间复杂度 O(1)
    def add_last(self, val):
        if self.is_full():
            self.resize(self.capacity * 2)
        # 因为 end 是开区间，所以是先赋值，再右移
        self.arr[self.end] = val
        self.end = (self.end + 1) % self.capacity
        self.count += 1

    # 删除数组尾部元素，时间复杂度 O(1)
    def remove_last(self):
        if self.is_empty():
            raise Exception("Array is empty")
        # 因为 end 是开区间，所以先左移，再赋值
        self.end = (self.end - 1 + self.capacity) % self.capacity
        val = self.arr[self.end]
        self.arr[self.end] = None
        self.count -= 1
        # 缩容
        if self.count > 0 and self.count == self.capacity // 4:
            self.resize(self.capacity // 2)
        return val

    # 获取数组头部元素，时间复杂度 O(1)
    def get_first(self):
        if self.is_empty():
            raise Exception("Array is empty")
        return self.arr[self.start]

    # 获取数组尾部元素，时间复杂度 O(1)
    def get_last(self):
        if self.is_empty():
            raise Exception("Array is empty")
        # end 是开区间，指向的是下一个元素的位置，所以要减 1
        return self.arr[(self.end - 1 + self.capacity) % self.capacity]

    def is_full(self):
        return self.count == self.capacity

    def size(self):
        return self.count

    def is_empty(self):
        return self.count == 0
```
