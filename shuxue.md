ctrl +shift +p



简单说就是：等待 readContract 操作完成，然后把结果存到 response 变量里。

const total: number
声明一个名为 total 的常量
: number 是 TypeScript 类型注解，指定 total 必须是数字类型
这个变量将存储计算后的总和结果
useMemo(...)
React 提供的一个钩子函数，用于缓存计算结果
作用是避免在组件重新渲染时重复执行昂贵的计算
只有当依赖项发生变化时，才会重新计算并更新缓存
() => calculateTotal(amounts)
这是一个箭头函数，作为 useMemo 的第一个参数（计算函数）
当需要计算时，会调用 calculateTotal(amounts) 函数
amounts 是传入计算函数的参数（要处理的字符串）
这个函数的返回值会被 useMemo 缓存起来
[amounts]
这是依赖项数组，作为 useMemo 的第二个参数
数组中的 amounts 是我们的依赖项
当 amounts 的值发生变化时，useMemo 会重新执行计算函数并更新缓存
如果 amounts 没有变化，useMemo 会直接返回上一次缓存的结果

str 是类型导向的命名，强调 “变量是字符串类型”，不涉及内容含义。
amt 是业务导向的命名，强调 “变量代表金额 / 数量”，隐含了业务含义，更适合处理与数值相关的字符串。