import type { Assessment } from '../.vitepress/theme/types'

export const ASSESSMENTS: Assessment[] = [
  {
    id: 'communication',
    title: '🗣️ 你的沟通风格',
    intro:
      '从「表达清晰度」「共情温度」「坚定程度」「灵活应变」四个维度，看看你平时是怎么说话的。凭第一感觉作答，没有对错。',
    dimensions: [
      {
        key: 'clarity',
        name: '表达清晰',
        high: '你说话有条理、重点明确，别人很少误会你的意思。继续保持「结论先行」的好习惯。',
        low: '你的想法常常在嘴边绕圈子。试试先说结论、再讲理由，用「第一、第二、第三」帮自己理清思路。'
      },
      {
        key: 'empathy',
        name: '共情温度',
        high: '你能照顾到对方的感受，大家愿意跟你说心里话。记得也照顾一下自己的感受。',
        low: '你更关注事情本身，有时会让人觉得有点冷。开口前先问自己一句：「对方此刻是什么心情？」'
      },
      {
        key: 'assertive',
        name: '坚定表达',
        high: '你敢于说出自己的立场和需求，也能温和地拒绝别人。注意别在着急时变成强势。',
        low: '你常常委屈自己、不好意思拒绝。练习用「我」开头说出需求：「我需要……」「我这次不方便……」'
      },
      {
        key: 'flex',
        name: '灵活应变',
        high: '你能根据对象和场合调整说法，跟老人、孩子、领导都聊得来。',
        low: '你习惯一种说法走遍天下。试试说话前先想想：「对方是谁？他最关心什么？」'
      }
    ],
    items: [
      { text: '讲一件事时，我习惯先说结论，再说原因。', dim: 'clarity' },
      { text: '别人经常要追问「所以你到底想说什么？」', dim: 'clarity', reverse: true },
      { text: '发长消息前，我会先在心里理一下顺序。', dim: 'clarity' },
      { text: '我说话时容易想到哪说到哪。', dim: 'clarity', reverse: true },
      { text: '我能用一两句话概括一件复杂的事。', dim: 'clarity' },
      { text: '向别人说明一件事后，我会确认对方是否听明白了。', dim: 'clarity' },

      { text: '朋友向我倾诉时，我会先听完，而不是急着给建议。', dim: 'empathy' },
      { text: '我能察觉到别人话里没说出口的情绪。', dim: 'empathy' },
      { text: '别人难过时，我常说「这有什么大不了的」。', dim: 'empathy', reverse: true },
      { text: '批评别人之前，我会想想怎么说对方更容易接受。', dim: 'empathy' },
      { text: '我觉得道理讲清楚就行，感受不重要。', dim: 'empathy', reverse: true },
      { text: '家人说话带情绪时，我能先安抚情绪再谈事情。', dim: 'empathy' },

      { text: '不想做的事，我能比较自然地说「不」。', dim: 'assertive' },
      { text: '开会或聚会时，即使和大家意见不同，我也会说出来。', dim: 'assertive' },
      { text: '为了不得罪人，我经常违心地答应别人。', dim: 'assertive', reverse: true },
      { text: '当别人越界时，我会明确地告诉对方。', dim: 'assertive' },
      { text: '提出自己的需求时，我总觉得很不好意思。', dim: 'assertive', reverse: true },
      { text: '被误解时，我会心平气和地为自己澄清。', dim: 'assertive' },

      { text: '跟长辈和跟同龄人说话，我会用不同的方式。', dim: 'flex' },
      { text: '发现对方没兴趣时，我能很快换个话题。', dim: 'flex' },
      { text: '场面冷下来时，我能找到话题打破沉默。', dim: 'flex' },
      { text: '不管对谁，我都是同一套说法。', dim: 'flex', reverse: true },
      { text: '对方情绪激动时，我会调整自己的语速和语气。', dim: 'flex' },
      { text: '我能用对方熟悉的例子解释陌生的事物。', dim: 'flex' }
    ]
  }
]
