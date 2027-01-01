// 成书材料的空底子：新书没写的，用这里的，不会漏出《梦回大唐》的人和事。字段和 tang.js 一一对应
export const facts = {}, endings = {}, cast = {}, poems = {}, chapters = {}, cineArt = {}, cineCaption = {}, shotArt = {}, opponents = {}, choices = {}, bondWords = {}, bondNote = {}, chapterFix = {}, choiceFix = {};
export const keyChoices = [], people = [], hardFacts = [], blanks = [], threads = [], others = [], styleSamples = [];
export const styleRules = ['现代白话，第一人称，干净，有画面，有留白。段落 60 至 180 字。'];
export const ended = (S) => (S.endings || []).length > 0, revealed = ended, world = () => [];
export const directions = () => [['顺着往下写', '从上一段收尾处接下去。'], ['岔进一段空白', '挑一个已经过去的夜晚，写它的下半夜。史书与前文都没有写，所以怎么写都不算错。'], ['换一双眼睛', '用一个配角的第一人称，把“我”经历过的一场重写一遍。']];
export const meta = { title: '', en: '', subtitle: (n) => `${n}的书`, series: 'Playful Books', epigraph: ['', ''], unfinished: ['纸还有，墨还有。', '写到这里，故事还在往前走。'], colophon: (n) => [`本书由${n}亲身走过；书中的每一次选择都只属于这一册。换一个人来走，会是另一本书。`], premise: '', friends: [], hero: '故事里的“我”', authors: '古人', secret: '6. 还没有揭晓的事，不要猜，也不要提前解释。' };
