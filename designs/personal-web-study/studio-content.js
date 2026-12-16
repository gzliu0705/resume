"use strict";
// Language slots: [简体中文, English, 日本語]. Leave unfinished translations blank.
const locales=["zh-Hans","en","ja"];
const copy={
 name:["刘冠章","Wentworth Liu","劉冠章"], home:["首页","Home","ホーム"], projects:["作品","Projects","作品"], notes:["随记","Notes","ノート"], career:["职业经历","Career","キャリア"], menu:["菜单","Menu","メニュー"], language:["语言","Language","言語"], skip:["跳到正文","Skip to content","本文へ"],
 contact:["联系方式","Contact","連絡先"], backTop:["回到顶部","Back to top","ページ上部へ"], ofTotal:["共","of","全"],
 hello:["你好，我是","Hi, I’m","こんにちは"],
 title:["痕迹与岔路","Traces and Crossroads"],
 intro:["同一个结果，未必只有一种来路，也未必只有一种去处。","More than one path can lead here, and more than one can lead onward."],
 featured:["精选项目","Featured project","ピックアップ"], more:["还有这些。","A few more things.","ほかにつくったもの。"], allProjects:["看全部作品","View all projects","作品をすべて見る"], prev:["上一件","Previous project","前の作品"], next:["下一件","Next project","次の作品"], allNotes:["看全部随记","View all notes","ノートをすべて見る"],
 projectLead:["电动车数据、内容推广与科研工具。","Electric vehicles, media and research.","電気自動車・販促・研究ツール。"],
 all:["全部","All","すべて"], active:["案例草稿","Case draft","事例の下書き"], finished:["工具已完成","Tool completed","ツール完成"], sketch:["试做","Sketch","試作"],
 homeNotesLead:["有些事先记下，不急着得出结论。","Some things are worth writing down before I know what to make of them.","すぐに答えを出さず、まず書き留めておくこと。"],
 homeNotesLabel:["手账","Notebook","手帖"], homeNotesRecent:["近来写下的","Recent entries","最近のノート"],
 notePrevPage:["上一页","Previous page","前のページ"], noteNextPage:["下一页","Next page","次のページ"],
 notePagePosition:["第 {page} 页，共 {total} 页","Page {page} of {total}","{total} ページ中 {page} ページ目"],
 homeNoteRead:["阅读原文","Read the note","ノートを読む"],
 noteLead:["偶尔几句，偶尔一小篇。","A line here, a short piece there.","ときどき一言、ときどき短い文章。"], notebook:["月度手账","Monthly notebook","月ごとの手帖"], topics:["主题书架","Topic shelves","テーマ別の本棚"],
 yearsWithNotes:["随记年份","Notes by year","年別のノート"], monthsWithNotes:["月份书签","Month bookmarks","月のしおり"], currentMonth:["当前月份","Current month","表示中の月"], currentTopic:["当前主题","Current topic","表示中のテーマ"], count:["则随记","notes","件のノート"], countOne:["则随记","note","件のノート"], projectCount:["件作品","projects","件の作品"], projectCountOne:["件作品","project","件の作品"],
 noNotes:["还没有发布的随记。","No notes have been published yet.","公開済みのノートはまだありません。"],
 draftHeading:["还在写","In the works","執筆中"], draftLabel:["未发布","Unpublished","未公開"],
 shelfMore:["展开其余 {count}","Show {count} more","残りの{count}を表示"], shelfLess:["收起其他随记","Hide other notes","ほかのノートを閉じる"],
 noteChinese:["中文原文","Chinese original","中国語の原文"],
 backProjects:["返回作品","Back to projects","作品一覧に戻る"], backNotes:["返回随记","Back to notes","ノート一覧に戻る"], toc:["本页目录","On this page","ページ内目次"], context:["问题从哪里来","The question","出発点となる問い"], role:["我负责的部分","My role","私の担当"], method:["怎么看这个问题","How to read the case","事例の見方"], limits:["这个案例没有说明什么","What this doesn’t show","この事例からは言えないこと"], sources:["出处","Source","出典"], related:["相关作品","Related work","関連する作品"],
 careerRole:["数据科学家","Data Scientist","データサイエンティスト"],
 missing:["以下为中文原文。","No English version yet. The Chinese original is shown below.","日本語版はまだありません。中国語の原文を表示しています。"],
 missingMotto:["以下为中文原文。","The Chinese original is shown here.","タイトルと座右の銘は中国語の原文です。"],
 original:["切到中文原文","Switch to Chinese","中国語の原文へ"], unknown:["找不到这页","Page not found","ページが見つかりません"]
};

const linkedinProfile="https://www.linkedin.com/in/wentworth-liu-4a4a02413/";
const contactEmail="gzliu0705@gmail.com";

const topics={method:["动手试","Trying things","試してみる"], thinking:["想一会儿","Thinking it through","少し考える"], everyday:["日常观察","Everyday observations","日々の観察"]};
const topicIntros={
 method:["把一个做法拆小一点，看看换个条件会发生什么。","Take a small method apart and see what changes under different conditions.","小さな方法を分解し、条件を変えると何が起こるか確かめます。"],
 thinking:["暂时没有答案，也值得记下的问题。","Questions worth keeping before they have answers.","まだ答えはなくても、書き留めておきたい問い。"],
 everyday:["从一件具体的小事讲起。","Start with a small, concrete moment.","身近な一つの出来事から。"]
};
// The first three entries use the date their site drafts were created (YYYY-MM-DD).
const notes=[
 {id:"spending-less",date:"2026-12-15",topic:"thinking",title:["少花钱，就一定过得更差吗？"],text:["如果今天买到了同样合用、但更耐用也更便宜的东西，花得少不等于过得差。倘若少花的那笔钱来自被迫取消的出行，情况就不同了。光看账单少了多少，区分不了这两种变化。"]},
 {id:"look-at-the-queue",date:"2026-12-15",topic:"method",title:["我以为该看平均值，后来先看了队列"],text:["如果今天只能看五条记录，知道所有记录的平均分，并不能告诉我从哪里下手。我想看的还有前五条各因为什么排在这里，以及把第六条换进来，会漏掉什么。"]},
 {id:"teaching-together",date:"2026-12-15",topic:"everyday",title:["一堂一起上的英语课"],text:["准备从志愿共教中选一个愿意分享的课堂片段。具体场景待补。"]}
];
const noteDrafts=[];
