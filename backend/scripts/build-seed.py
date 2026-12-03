#!/usr/bin/env python3
"""Generates seed.sql (reciters + morning adhkar) - public sources only."""
import json,re,urllib.request,sys
def q(s): return "'"+str(s).replace("'","''")+"'"
rec=[
 ('alafasy','مشاري راشد العفاسي','aq','ar.alafasy'),
 ('husary','محمود خليل الحصري','aq','ar.husary'),
 ('husary-mujawwad','الحصري (المجوّد)','aq','ar.husarymujawwad'),
 ('husary-muallim','الحصري (المعلّم)','ea','Husary_Muallim_128kbps'),
 ('minshawi','محمد صديق المنشاوي (مرتّل)','ea','Minshawy_Murattal_128kbps'),
 ('minshawi-mujawwad','المنشاوي (المجوّد)','ea','Minshawy_Mujawwad_192kbps'),
 ('abdulbasit','عبدالباسط عبدالصمد (مرتّل)','aq','ar.abdulsamad'),
 ('abdulbasit-mujawwad','عبدالباسط عبدالصمد (المجوّد)','ea','Abdul_Basit_Mujawwad_128kbps'),
 ('tablawi','محمد محمود الطبلاوي','ea','Mohammad_al_Tablaway_128kbps'),
 ('sudais','عبدالرحمن السديس','aq','ar.abdurrahmaansudais'),
 ('shuraim','سعود الشريم','aq','ar.saoodshuraym'),
 ('maher','ماهر المعيقلي','aq','ar.mahermuaiqly'),
 ('hudhaify','علي الحذيفي','aq','ar.hudhaify'),
 ('shaatree','أبو بكر الشاطري','aq','ar.shaatree'),
 ('ajamy','أحمد العجمي','aq','ar.ahmedajamy'),
 ('basfar','عبدالله بصفر','aq','ar.abdullahbasfar'),
 ('rifai','هاني الرفاعي','aq','ar.hanirifai'),
 ('ayyoub','محمد أيوب','aq','ar.muhammadayyoub'),
 ('jibreel','محمد جبريل','aq','ar.muhammadjibreel'),
 ('akhdar','إبراهيم الأخضر','aq','ar.ibrahimakhbar'),
 ('aymanswoaid','أيمن سويد','aq','ar.aymanswoaid'),
 ('dussary','ياسر الدوسري','ea','Yasser_Ad-Dussary_128kbps'),
 ('qatami','ناصر القطامي','ea','Nasser_Alqatami_128kbps'),
 ('budair','صلاح البدير','ea','Salah_Al_Budair_128kbps'),
 ('qahtani','خالد القحطاني','ea','Khaalid_Abdullaah_al-Qahtaanee_192kbps'),
 ('neana','أحمد نعينع','ea','Ahmed_Neana_128kbps'),
 ('suesy','علي حجاج السويسي','ea','Ali_Hajjaj_AlSuesy_128kbps'),
 ('abbad','فارس عباد','ea','Fares_Abbad_64kbps'),
]
sql=["DELETE FROM reciters;","DELETE FROM adhkar WHERE category='morning';"]
for i,(a,b,c,d) in enumerate(rec): sql.append(f"INSERT INTO reciters VALUES({q(a)},{i},{q(b)},{q(c)},{q(d)});")
raw=json.load(urllib.request.urlopen('https://ahegazy.github.io/muslimKit/json/azkar_sabah.json'))
def clean(t):
    t=t.replace('\u0640','').replace('\r','')
    t=re.sub(r"^\s*'|'\s*$","",t.strip()); t=t.replace("'","")
    return re.sub(r'[ \t]+',' ',t).strip()
for i,it in enumerate(raw['content']):
    sql.append(f"INSERT INTO adhkar VALUES({q('morning-%02d'%(i+1))},'morning',{i},{q(clean(it['zekr']))},{int(it.get('repeat') or 1)},{q(clean(it['bless'])) if it.get('bless') else 'NULL'},{q('حصن المسلم')});")
open(sys.argv[1],'w',encoding='utf8').write('\n'.join(sql)+'\n'); print(len(rec),'reciters',len(raw['content']),'adhkar')
