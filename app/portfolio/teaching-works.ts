import type { PortfolioWork } from './work-types';

const uploadedFile = (folder: string, filename: string) =>
  `/portfolio/${folder}/${encodeURIComponent(filename)}`;

const classroomDeck = (
  folder: string,
  filename: string,
  title: string,
  description: string,
  tag: string,
  attachments?: PortfolioWork['attachments'],
  previewHref?: string,
): PortfolioWork => ({
  title,
  description,
  tag,
  href:
    previewHref ?? uploadedFile(folder, filename.replace(/\.pptx$/i, '.pdf')),
  download: uploadedFile(folder, filename),
  downloadLabel: '下载 PPTX',
  attachments,
});

const mathDeck = (
  grade: string,
  filename: string,
  title: string,
  description: string,
  attachments?: PortfolioWork['attachments'],
) =>
  classroomDeck(
    `ppt/math/classroom/${grade}`,
    filename,
    title,
    description,
    `${grade === 'grade2' ? '二' : grade === 'grade3' ? '三' : '五'}年级奥数`,
    attachments,
  );

const pythonDeck = (
  filename: string,
  title: string,
  description: string,
  attachments?: PortfolioWork['attachments'],
) =>
  classroomDeck(
    'ppt/python/classroom',
    filename,
    title,
    description,
    'Python 教学',
    attachments,
  );

const htmlLesson = (slug: string, title: string, description: string): PortfolioWork => ({
  title,
  description,
  href: `/portfolio/ppt/html/${slug}/index.html`,
  thumbnail: `/portfolio/previews/html-${slug}.jpg`,
  tag: 'HTML PPT',
  previewLabel: '在线打开',
});

export const pptGroups: Record<string, PortfolioWork[]> = {
  'HTML PPT': [
    htmlLesson('python-while', 'Python · 第 19 课 初识 while 循环', '用输出 1 到 100 的例子，练习追踪条件、循环体和变量更新。'),
    htmlLesson('python-calendar', 'Python · 第 29 课 万年历', '用闰年条件和日期运算推算星期，练习用循环排出月历。'),
    htmlLesson('python-functions', 'Python · 第 43 课 函数入门', '从调用已有函数入手，练习定义和调用简单的无参数函数。'),
    htmlLesson('python-functions-arguments', 'Python · 第 44 课 函数的参数与返回值', '用参数向函数传入数据，再用 return 将结果交回给调用者。'),
    htmlLesson('cpp-if-one', 'C++ · if 语句（一）', '用具体情境观察条件是否成立，练习编写和调试 if 语句。'),
    htmlLesson('grade5-linear-equations', '五年级奥数 · 列方程解应用题 第 1 课', '从题目中找等量关系，练习设未知数、列方程并检验结果。'),
    {
      "title": "Python · 风车",
      "description": "从绘制六边形入手，练习循环和变量。",
      "href": "/portfolio/ppt/html/python-windmill/index.html",
      "tag": "HTML PPT",
      "previewLabel": "在线打开"
    },
    {
      "title": "奥数 · 一笔画问题（体验）",
      "description": "从七桥问题出发，探索一笔画的规律。",
      "href": "/portfolio/ppt/html/one-stroke/index.html",
      "tag": "HTML PPT",
      "previewLabel": "在线打开",
      "attachments": [{
        href: uploadedFile('ppt/html/one-stroke', '一笔画_课后练习与答案.docx'),
        label: '下载课后练习与答案',
      }]
    },
    {
      "title": "奥数 · 鸡兔同笼第一课",
      "description": "从鸡兔数量和腿数的关系入手推理。",
      "href": "/portfolio/ppt/html/chicken-rabbit/index.html",
      "tag": "HTML PPT",
      "previewLabel": "在线打开"
    },
    {
      "title": "C++ 位运算专题",
      "description": "通过交互演示观察位运算和二进制变化。",
      "href": "/portfolio/ppt/html/bitwise-topic/index.html",
      "tag": "HTML PPT",
      "previewLabel": "在线打开"
    }
  ],
  'C++': [
    ['一维数组的插入问题', 'array-insert', '10 页'],
    ['一维数组的删除', 'array-delete', '17 页'],
    ['一维数组计数（一）', 'array-count-one', '17 页'],
    ['进制（一）：认识进制与 C++ 表示', 'number-systems-one', '24 页'],
    ['进制（二）：进制转换与程序应用', 'number-systems-two', '21 页'],
  ].map(([title, slug, meta]) => ({
    title,
    description: 'C++ 教学课件',
    href: `/portfolio/ppt/cpp/${slug}.pdf`,
    download: `/portfolio/ppt/cpp/${slug}.pptx`,
    thumbnail: `/portfolio/ppt/cpp/${slug}.png`,
    tag: 'C++',
    meta,
    downloadLabel: '下载 PPTX',
  })),
  二年级奥数: [
    htmlLesson('grade2-odd-even-applications', '奇与偶的应用', '从两两配对和看个位入手，练习判断奇偶并解决简单问题。'),
    mathDeck(
      'grade2',
      '二年级奥数_找规律填数.pptx',
      '找规律填数',
      '观察数列变化，找出规律并补全数。',
    ),
    mathDeck(
      'grade2',
      '二年级奥数_第01课_图形计算.pptx',
      '第 01 课 · 图形计算',
      '从图形关系出发，练习观察与计算。',
    ),
    mathDeck(
      'grade2',
      '二年级奥数_第02课_比长短.pptx',
      '第 02 课 · 比长短',
      '用比较与转化的方法分析长度关系。',
    ),
  ],
  三年级奥数: [
    htmlLesson('grade3-chicken-rabbit-intro', '鸡兔同笼第 1 课 · 列表法与画图法（三年级版）', '从头数和腿数出发，试着有序列表，再用补腿画图法验证答案。'),
    mathDeck(
      'grade3',
      '逻辑推理——三年级体验课.pptx',
      '逻辑推理 · 三年级体验课',
      '从具体情境开始，练习有根据地推理。',
    ),
  ],
  四年级奥数: [
    htmlLesson('grade4-distributive-property-basics', '第 3 课 · 乘法分配律基础课', '复习展开与合并，练习藏一法、寻找倍数关系和拆分法。'),
    htmlLesson('grade4-parity-add-subtract', '奇数与偶数的加减法', '归纳加减法中的奇偶规律，再用页码、选数和棋盘问题练习推理。'),
    htmlLesson('grade4-chicken-rabbit-grouping', '鸡兔同笼第 3 课 · 打包法', '从等量分组入手，用一组里的只数与腿数解决鸡兔同笼问题。'),
    ...[
      ['四年级奥数 第 01 课：加减法巧算', 'grade4-clever-add-subtract', '28 页'],
      ['四年级奥数 第 02 课：乘除法巧算', 'grade4-clever-multiply-divide', '29 页'],
    ].map(([title, slug, meta]) => ({
      title,
      description: '四年级数学思维课件',
      href: `/portfolio/ppt/math/${slug}.pdf`,
      download: `/portfolio/ppt/math/${slug}.pptx`,
      thumbnail: `/portfolio/ppt/math/${slug}.png`,
      tag: '四年级奥数',
      meta,
      downloadLabel: '下载 PPTX',
    })),
  ],
  五年级奥数: [
    htmlLesson('grade5-meeting-problems', '列方程解应用题 · 相遇问题', '用动态线段图理解相向而行，再用算术法和方程法分析相遇问题。'),
    htmlLesson('grade5-travel-equations-one', '行程问题（一）· 分段行程与往返行程', '用路程、速度和时间的关系分析分段与往返行程，练习列方程。'),
    htmlLesson('grade5-equation-equivalent-relations', '第 9 课 · 设未知数与等量关系', '练习直接设未知数、间接设未知数，并从题意中找出等量关系。'),
    mathDeck(
      'grade5',
      '五年级奥数_初识等差数列_绘本课堂.pptx',
      '初识等差数列 · 绘本课堂',
      '借助图景发现相邻数之间的变化规律。',
    ),
    mathDeck(
      'grade5',
      '五年级奥数_第01讲_小数巧算.pptx',
      '第 01 讲 · 小数巧算',
      '观察小数运算结构，练习巧算方法。',
      [
        {
          href: uploadedFile(
            'ppt/math/classroom/grade5',
            '第01讲_小数巧算_课后练习.docx',
          ),
          label: '下载课后练习 DOCX',
        },
      ],
    ),
    mathDeck(
      'grade5',
      '五年级奥数_除法巧算专题_五道题精讲_绘本课堂.pptx',
      '除法巧算专题 · 五道题精讲',
      '围绕五道典型题，练习发现除法中的简算关系。',
    ),
    mathDeck(
      'grade5',
      '等差数列_求第几项与项数_极简课堂.pptx',
      '等差数列 · 求第几项与项数',
      '沿着等差规律，求第几项与项数。',
    ),
  ],
  六年级奥数: [
    htmlLesson('grade6-percentage-review', '百分数专项复习课', '复习百分数的意义、百分率、求量、折扣与利率，用五个主题串起同一条数量关系。'),
    htmlLesson('grade6-divisibility-last-digit-digit-sum', '数论第 2 课 · 整除一：末尾性与数和性', '根据末尾数字或各位数字之和判断整除，练习用这些规则解决数字填空。'),
    htmlLesson('grade6-divisibility-factor-difference', '数论第 3 课 · 整除二：拆倍性与差性', '拆分除数，观察互质条件，再用交错求和与分段相减判断整除。'),
    htmlLesson('grade6-divisibility-properties', '数论第 4 课 · 整除的性质与应用', '用整除的传递性和组合性解决证明、数字填空与分类计数问题。'),
  ],
  Python: [
    htmlLesson('python-function-return', 'Python · 函数的返回值', '用单步演示观察 return 如何把结果交回调用处，再做代码纠错和上机练习。'),
    htmlLesson('python-list-operations', 'Python · 列表进阶：切片与增删改查', '练习用下标和切片读取列表，并对列表元素进行增删改查。'),
    htmlLesson('python-list-intro', 'Python · 第 30 课 初识列表', '用列表保存一组数据，练习创建列表、按下标取值和编写简单程序。'),
    pythonDeck(
      '第1课-认识Python_.pptx',
      '第 1 课 · 认识 Python',
      '从熟悉的例子开始，认识 Python 程序。',
    ),
    pythonDeck(
      '第2课_print输入语句.pptx',
      '第 2 课 · print 与输入',
      '练习显示信息与接收用户输入。',
    ),
    pythonDeck(
      '第3课_可爱的变量.pptx',
      '第 3 课 · 可爱的变量',
      '用变量保存数据，并观察数据如何参与计算。',
    ),
    pythonDeck(
      '第4课_基本数学运算.pptx',
      '第 4 课 · 基本数学运算',
      '使用 Python 完成常见的数学运算。',
    ),
    pythonDeck(
      '第5课_数据类型.pptx',
      '第 5 课 · 数据类型',
      '区分常见数据类型及其用途。',
    ),
    pythonDeck(
      '第6课_数据的输入.pptx',
      '第 6 课 · 数据的输入',
      '读取输入内容，并把数据用于程序。',
    ),
    pythonDeck(
      '第7课_窗口交互设计上.pptx',
      '第 7 课 · 窗口交互设计（上）',
      '从窗口案例开始搭建交互程序。',
    ),
    pythonDeck(
      '第8课_图形交互设计下.pptx',
      '第 8 课 · 图形交互设计（下）',
      '在图形界面中设计程序交互。',
    ),
    pythonDeck(
      '第9课_bool数据与比较表达式.pptx',
      '第 9 课 · bool 与比较表达式',
      '用比较表达式判断条件，并认识布尔值。',
    ),
    pythonDeck(
      '第10课_if条件语句.pptx',
      '第 10 课 · if 条件语句',
      '根据条件决定程序接下来执行的内容。',
    ),
    pythonDeck(
      '第11课_逻辑运算符.pptx',
      '第 11 课 · 逻辑运算符',
      '组合条件，理解 and、or 与 not。',
    ),
    pythonDeck(
      '第12课_运算符的优先级.pptx',
      '第 12 课 · 运算符的优先级',
      '判断表达式的求值顺序与运行结果。',
    ),
    pythonDeck(
      '第13课.if-else语句.pptx',
      '第 13 课 · if-else 语句',
      '使用双分支处理条件成立与不成立。',
    ),
    pythonDeck(
      '第14课_多重if结构.pptx',
      '第 14 课 · 多重 if 结构',
      '用多个条件处理分段判断。',
    ),
    pythonDeck(
      '第15课_if结构的嵌套.pptx',
      '第 15 课 · if 结构的嵌套',
      '通过逐层判断表达更复杂的条件。',
    ),
    pythonDeck(
      '第19课Python_for与while循环习题课.pptx',
      '第 19 课 · for 与 while 循环习题课',
      '围绕循环代码理解、运行过程与综合练习展开。',
      [
        {
          href: uploadedFile(
            'ppt/python/classroom',
            '习题课Python_for与while循环习题课答案册.pdf',
          ),
          label: '查看答案册 PDF',
        },
      ],
    ),
    pythonDeck(
      '第21课_拆弹猜数字游戏_美化课堂版.pptx',
      '第 21 课 · 拆弹猜数字游戏',
      '用猜数字闯关串联条件与程序运行过程。',
    ),
    pythonDeck(
      '第22课.for循环.pptx',
      '第 22 课 · for 循环',
      '用 for 循环重复执行有规律的操作。',
    ),
    pythonDeck(
      '第24课_海龟绘图基础指令.pptx',
      '第 24 课 · 海龟绘图基础指令',
      '用绘图指令观察程序步骤与图形变化。',
    ),
    pythonDeck(
      '第34课.多维列表.pptx',
      '第 34 课 · 多维列表',
      '用行与列组织数据，并访问列表中的元素。',
    ),
    pythonDeck(
      '第40课_字典.pptx',
      '第 40 课 · 字典',
      '使用键值关系存取一组有关联的数据。',
    ),
    pythonDeck(
      '习题课if分支语句_综合练习.pptx',
      'if 分支语句 · 综合练习',
      '通过综合题巩固条件判断与分支结构。',
    ),
  ],
};
