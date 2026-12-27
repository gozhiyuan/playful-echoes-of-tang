"""Shared motifs, numbered notation (gong = 1)."""
# 明月: the leap 6, -> 3 is "raising one's head"
MOON=["6,/:1 3~:2 2:1","3:.5 5~:3.5","6:1.5 5:.5 3:1 2:1","3~:4",
      "6,/:1 3:2 5:1","6:.5 1'~:3.5","6:1 5:.5 3:.5 2:1 1:1","2~:4",
      "3/:1 5:2 6:1","1':1.5 2':.5 6~:2","5:1 6:.5 5:.5 3:1 2:1","5~:4",
      "6,/:1 3~:2 2:1","1:.5 2:.5 3:1 5~:2","3:1 2:.5 1:.5 2:1 1:1","6,~:4"]
MCH=["6 1 3","1 3 5","4 1 5","6 3 1","6 1 3","4 6 1","2 5 6","5 1 2","1 3 5","4 6 1","2 6 1","5 2 5","6 1 3","1 5 3","4 1 3","6 3 1"]
MBS="6 1 4 6 6 4 2 5 1 4 2 5 6 1 4 6".split()
# 谪仙 (Li Bai): a run that will not stay on the ground
LIBAI=["5,:.5 1:.5 2:.5 3:.5 5~:2","6:.5 5:.5 3:1 5~:2","1':1.5 6:.5 5:1 3:1","2~:4",
       "5,:.5 1:.5 2:.5 3:.5 5:1.5 6:.5","1':1 2':.5 1':.5 6~:2","5:1 6:.5 5:.5 3:.5 2:.5 3:.5 2:.5","1~:4"]
LCH=["1 3 5","6 1 3","4 6 1","5 2 5","1 3 5","4 6 1","2 6 4","1 5 3"]
LBS="1 6 4 5 1 4 2 1".split()
ST={'1':0,'2':2,'3':4,'4':5,'5':7,'6':9,'7':11}
def chord(s,key,lo=48):
    o=[]
    for c in s.split():
        m=key+ST[c]
        while m<lo:m+=12
        while m>=lo+12:m-=12
        if m in o:m+=12
        o.append(m)
    return o
def bass(d,key,lo=34):
    m=key+ST[d]
    while m<lo:m+=12
    while m>=lo+12:m-=12
    return m
def arp(s,key,lo=48,pat='0 1 2 3 2 1 2 1',sp=.5):
    """broken chord as absolute events -> [(beat,midi)]"""
    c=chord(s,key,lo);c=sorted(c);c=c+[c[0]+12,c[1]+12,c[2]+12]
    return [(i*sp,c[int(k)]) for i,k in enumerate(pat.split()) if k!='-']
