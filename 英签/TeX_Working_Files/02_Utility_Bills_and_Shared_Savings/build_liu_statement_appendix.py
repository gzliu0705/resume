from pathlib import Path

OUT = Path('Liu_Statement_Appendix.tex')

# no., description, date, amount, balance, place/postscript, counterparty, colour
R = [
('1','UnionPay credit','20250823','500.00','500.00',"Yu'e Bao withdrawal",'20889223338353410156 / Alipay (China) Network Technology Co., Ltd.','wang'),
('2','Merchant payment','20250823','-2.04','497.96','Alipay – external merchant – Hangzhou Cainiao Supply Chain Management Co., Ltd.','Z******0010 / *** Company',''),
('3','Transfer received','20250823','715.00','1,212.96','Electronic remittance','3241659980120065945 / Guanzhang Liu','liu'),
('4','Merchant payment','20250825','-67.00','1,145.96','Tenpay – WeChat Pay – Beijing Daodao Culture Communication Co., Ltd.','Z******0010 / *** Company',''),
('5','Merchant payment','20250825','-4.00','1,141.96','Tenpay – WeChat Pay – 24H Convenience Purchase','Z******0010 / *** Ligou',''),
('6','UnionPay credit','20250903','500.00','1,641.96',"Yu'e Bao transfer out to card",'7116010187000000437 / Ant (Hangzhou) Fund Sales Co., Ltd.','wang'),
('7','Remittance','20250920','500.00','2,141.96','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('8','Interest credited','20250921','0.06','2,142.02','','',''),
('9','Payment-institution withdrawal','20251002','500.00','2,642.02',"Yu'e Bao withdrawal",'215500690 / Alipay Payment Technology Co., Ltd.','wang'),
('10','Remittance','20251002','500.00','3,142.02','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('11','Bill payment','20251012','-195.00','2,947.02','Tenpay – WeChat Pay – State Grid','Z******0010 / ** State Grid','electricity'),
('12','Merchant payment','20251013','-3.60','2,943.42','Tenpay – WeChat Pay – Yuquan Water-Treatment Equipment','4******9202 / *** Equipment',''),
('13','Merchant payment','20251014','-18.62','2,924.80','Tenpay – WeChat Pay – SF Express','4******9202 / ** Express',''),
('14','Merchant payment','20251018','-1.50','2,923.30','Tenpay – WeChat Pay – Guangzhou Qian','Z******0010 / ** Qian',''),
('15','Merchant payment','20251018','-1.50','2,921.80','Tenpay – WeChat Pay – Guangzhou Qian','Z******0010 / ** Qian',''),
('16','Merchant payment','20251024','-21.80','2,900.00','Alipay – Taobao – Shanghai Lazars Information Technology Co., Ltd.','Z******0010 / *** Company',''),
('17','Merchant payment','20251106','-300.00','2,600.00','Tenpay – WeChat Pay – Beijing Xinzhi Huineng Digital-Intelligence Technology Service Co., Ltd.','Z******0010 / *** Company',''),
('18','Merchant payment','20251107','-15.00','2,585.00','Tenpay – WeChat Pay – SF Express','Z******0010 / ** Express',''),
('19','UnionPay credit','20251109','500.00','3,085.00',"Yu'e Bao withdrawal",'20889223338353410156 / Alipay Payment Technology Co., Ltd.','wang'),
('20','Remittance','20251115','500.00','3,585.00','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('21','Merchant payment','20251202','-2,000.00','1,585.00','Alipay – Alipay – Ant (Hangzhou) Fund Sales Co., Ltd.','Z******0010 / *** Company',''),
('22','Remittance','20251202','500.00','2,085.00','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('23','UnionPay credit','20251214','500.00','2,585.00',"Yu'e Bao withdrawal",'20889223338353410156 / Alipay Payment Technology Co., Ltd.','wang'),
('24','Interest credited','20251221','0.36','2,585.36','','',''),
('25','Merchant payment','20251228','-300.00','2,285.36','Tenpay – WeChat Pay – Beijing Zhibo Huizhong Technology Co., Ltd.','Z******0010 / *** Company','gas'),
('26','Remittance','20251228','2,000.00','4,285.36','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('27','Merchant payment','20251228','-81.80','4,203.56',"Tenpay – WeChat Pay – Sam's self-service checkout",'Z******0010 / *** Checkout',''),
('28','Merchant payment','20260109','-500.00','3,703.56','Alipay – Alipay – Ant (Hangzhou) Fund Sales Co., Ltd.','Z******0010 / *** Company',''),
('29','UnionPay credit','20260109','500.00','4,203.56',"Yu'e Bao withdrawal",'20889223338353410156 / Alipay Payment Technology Co., Ltd.','wang'),
('30','Merchant payment','20260113','-300.00','3,903.56','Alipay – external merchant – Mina Hair Styling, Greenland Qihang Branch','Z******0010 / ** Qihang Branch',''),
('31','Remittance','20260114','1,000.00','4,903.56','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('32','Merchant payment','20260131','-300.00','4,603.56','Tenpay – WeChat Pay – Beijing Xinzhi Huineng Digital-Intelligence Technology Service Co., Ltd.','4******9202 / *** Company',''),
('33','Merchant payment','20260131','-20.00','4,583.56','Tenpay – WeChat Pay – Beijing Unit Trading Co., Ltd.','Z******0010 / *** Company',''),
('34','Purchase refund','20260131','10.00','4,593.56','Tenpay – Beijing Unit Trading Co., Ltd.','561740180 / Beijing Unit Trading Co., Ltd.',''),
('35','Bill payment','20260213','-100.00','4,493.56','Tenpay – WeChat Pay – State Grid','Z******0010 / ** State Grid','electricity'),
('36','Merchant payment','20260213','-100.00','4,393.56','Tenpay – WeChat Pay – Beijing Zhibo Huizhong Technology Co., Ltd.','Z******0010 / *** Company','gas'),
('37','Payment-institution withdrawal','20260216','500.00','4,893.56',"Yu'e Bao withdrawal",'215500690 / Alipay Payment Technology Co., Ltd.','wang'),
('38','Remittance','20260216','500.00','5,393.56','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('39','UnionPay credit','20260305','500.00','5,893.56',"Yu'e Bao withdrawal",'20889223338353410156 / Alipay Payment Technology Co., Ltd.','wang'),
('40','Remittance','20260306','500.00','6,393.56','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('41','Interest credited','20260321','0.61','6,394.17','','',''),
('42','UnionPay credit','20260401','500.00','6,894.17',"Yu'e Bao withdrawal",'20889223338353410156 / Alipay Payment Technology Co., Ltd.','wang'),
('43','Remittance','20260405','500.00','7,394.17','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('44','Merchant payment','20260407','-200.00','7,194.17','Tenpay – WeChat Pay – Beijing Zhibo Huizhong Technology Co., Ltd.','Z******0010 / *** Company',''),
('45','Remittance','20260420','500.00','7,694.17','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('46','Payment-institution withdrawal','20260504','500.00','8,194.17',"Yu'e Bao withdrawal",'215500690 / Alipay Payment Technology Co., Ltd.','wang'),
('47','Remittance','20260508','500.00','8,694.17','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('48','Remittance','20260602','500.00','9,194.17','Shared savings','6217858100033302436 / Yufeng Wang','wang'),
('49','Remittance','20260602','500.00','9,694.17','Shared savings','6214850131596477 / Guanzhang Liu','liu'),
('50','Top-up','20260605','-313.00','9,381.17','Alipay – Taobao – Zhang Gexiao','Z******0010 / * Gexiao',''),
('51','Merchant payment','20260610','-56.60','9,324.57','Alipay – Taobao – Jilin Jinlan Culture Media Co., Ltd.','Z******0010 / *** Company',''),
('52','Merchant payment','20260612','-267.00','9,057.57','Tenpay – WeChat Pay – scan QR code to pay','4******9202 / * Daqin',''),
('53','Merchant payment','20260617','-23.45','9,034.12','Alipay – Taobao – Chen Xi','Z******0010 / * Xi',''),
('54','Purchase refund','20260620','9.67','9,043.79','Alipay – Chen Xi','2088102132677623 / Chen Xi',''),
('55','Purchase refund','20260620','5.91','9,049.70','Alipay – Chen Xi','2088102132677623 / Chen Xi',''),
('56','Interest credited','20260621','1.03','9,050.73','','',''),
('57','Merchant payment','20260709','-69.50','8,981.23','Alipay – Tmall – Suzhou Jushang Meijia Home Furnishing Co., Ltd.','Z******0010 / *** Company',''),
('58','Remittance','20260710','500.00','9,481.23','Shared living expenses','6222024301096786502 / Yufeng Wang','wang'),
('59','Remittance','20260710','500.00','9,981.23','Transfer','6214850131596477 / Guanzhang Liu','liu'),
('60','Purchase refund','20260715','69.50','10,050.73','Alipay – Suzhou Jushang Meijia Home Furnishing Co., Ltd.','2088541321401304 / Suzhou Jushang Meijia Home Furnishing Co., Ltd.',''),
('61','Bill payment','20260717','-200.00','9,850.73','Tenpay – WeChat Pay – State Grid','Z******0010 / ** State Grid','electricity'),
('62','Merchant payment','20260718','-13.20','9,837.53','Tenpay – WeChat Pay – Didi Travel','Z******0010 / ** Travel',''),
('63','Merchant payment','20260718','-16.00','9,821.53','Tenpay – WeChat Pay – Didi Travel','Z******0010 / ** Travel',''),
('64','Merchant payment','20260726','-372.84','9,448.69','Alipay – Tmall – Hangzhou Meixiang Meijia E-commerce Co., Ltd.','Z******0010 / *** Company',''),
('65','Purchase refund','20260726','104.79','9,553.48','Alipay – Hangzhou Meixiang Meijia E-commerce Co., Ltd.','2088870344709493 / Hangzhou Meixiang Meijia E-commerce Co., Ltd.',''),
('66','Merchant payment','20260727','-413.39','9,140.09','Alipay – Taobao – He Jinguang','Z******0010 / * Jinguang',''),
('67','Purchase refund','20260727','18.99','9,159.08','Alipay – He Jinguang','2088452269622101 / He Jinguang',''),
('68','Purchase refund','20260727','3.32','9,162.40','Alipay – He Jinguang','2088452269622101 / He Jinguang',''),
('69','Merchant payment','20260729','-100.00','9,062.40','Tenpay – WeChat Pay – Beijing Zhibo Huizhong Technology Co., Ltd.','Z******0010 / *** Company','gas'),
]

def latex_row(row):
    no, desc, date, amount, balance, place, counter, colour = row
    prefix = f'\\rowcolor{{{colour}fund}}' if colour in ('liu', 'wang') else (f'\\rowcolor{{{colour}}}' if colour else '')
    return prefix + ' & '.join((f'{no} {desc}', date, amount, balance, place, counter)) + r'\\\hline'

def page(rows, number, size='4.75', leading='5.25', stretch='0.82'):
    body = '\n'.join(latex_row(r) for r in rows)
    return rf'''\statementheader
{{\small\textbf{{Complete English Translation — Page {number} of 3}}}}\\[-1mm]
\fontsize{{{size}}}{{{leading}}}\selectfont\renewcommand{{\arraystretch}}{{{stretch}}}
\begin{{tabular}}{{|P{{0.125\textwidth}}|P{{0.103\textwidth}}|P{{0.112\textwidth}}|P{{0.112\textwidth}}|P{{0.275\textwidth}}|P{{0.205\textwidth}}|}}\hline
\statementtablehead
{body}
\end{{tabular}}
\statementfooter'''

preface = r'''% Generated source for the Liu-statement appendix. Compile with XeLaTeX.
\documentclass[8pt,a4paper]{article}
\usepackage[a4paper,top=11mm,bottom=11mm,left=10mm,right=10mm]{geometry}
\usepackage{fontspec,graphicx,pdfpages,booktabs,array,ragged2e,xcolor}
\setmainfont{Arial}\newcommand{\rowcolor}[1]{}
\newcolumntype{P}[1]{>{\RaggedRight\arraybackslash}p{#1}}
\setlength{\parindent}{0pt}\setlength{\parskip}{3pt}
\definecolor{electricity}{RGB}{255,240,51}
\definecolor{gas}{RGB}{255,158,46}
\definecolor{liufund}{RGB}{115,217,128}
\definecolor{wangfund}{RGB}{102,173,255}
\newcommand{\statementheader}{\begin{center}\large\textbf{Transaction Statement for Individual Current Account of China Construction Bank}\\[-1mm]\small Card/Account No.: 6227000010013817137 \quad Customer: Guanzhang Liu \quad Currency: CNY \quad Period: 2025-07-30 to 2026-07-30\end{center}\vspace{-1mm}\footnotesize Total expenditure: CNY 6,376.84 \hfill Total income: CNY 15,439.24\par\vspace{1mm}}
\newcommand{\statementtablehead}{\toprule\textbf{No. / Description}&\textbf{Transaction date}&\textbf{Transaction amount}&\textbf{Account balance}&\textbf{Transaction place / postscript}&\textbf{Reciprocal A/C No. and A/C name}\\\midrule}
\newcommand{\statementfooter}{\vfill\scriptsize\textbf{Generation time:} 2026-07-30 10:27:47\\\textbf{Note:} The above statement includes all details within the query period. Each transaction is a real transaction, but the statement is not guaranteed to be continuous and is for customer reconciliation only.}
\begin{document}
\begin{center}{\Large\textbf{Annotated Joint-Account Transaction Statement}}\\[2mm]{\large\textbf{Statement issued to Guanzhang Liu}}\end{center}
\textbf{Purpose.} The next three pages are the original CCB statement for the joint account, visually marked to locate household-payment and account-funding entries. The following three pages are a complete English translation in the same transaction order and table structure. Amounts, balances, account numbers, masking, dates, and source order are retained exactly.

\textbf{Highlight legend.}\begin{center}\begin{tabular}{P{0.25\textwidth}P{0.68\textwidth}}
\colorbox{electricity}{\strut\quad}&\textbf{Electricity payment} — State Grid entries.\\[2mm]
\colorbox{gas}{\strut\quad}&\textbf{Gas payment} — Beijing Zhibo Huizhong Technology Co., Ltd. entries.\\[2mm]
\colorbox{liufund}{\strut\quad}&\textbf{Guanzhang Liu savings / contributions} — transfers naming Guanzhang Liu as the reciprocal account holder.\\[2mm]
\colorbox{wangfund}{\strut\quad}&\textbf{Yufeng Wang savings / contributions} — ten Yu'e Bao / UnionPay credits (CNY 5,000 in total) and the two explicitly annotated transfers from Yufeng Wang (“shared savings” and “shared living expenses”).
\end{tabular}\end{center}
\textit{The colours are transparent navigational markers only; the original statement remains fully readable. The companion statement issued to Yufeng Wang records the same transaction history and is retained in the evidence bundle without duplicate annotation or translation.}
\clearpage\includepdf[pages=-,pagecommand={}]{sources/a01_highlighted_v3.pdf}
'''

OUT.write_text(preface + page(R[:30], 1, '6.2', '7.1', '1.05') + '\\clearpage\n' + page(R[30:60], 2, '6.2', '7.1', '1.05') + '\\clearpage\n' + page(R[60:], 3, '5.5', '6.4', '1.0') + '\n\\end{document}\n', encoding='utf-8')
