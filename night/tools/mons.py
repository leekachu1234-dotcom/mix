B=lambda a,b,**k:((a,b),k)
bone=B((.13,.10,.06),(.50,.42,.28),rough=.55,scale=8,bump=.5,wet=((.05,.03,.015),4,.58))
blood=B((.12,.004,.003),(.30,.015,.01),rough=.22,scale=10)
steel=B((.10,.10,.11),(.42,.42,.44),rough=.35,metal=.85,scale=12,wet=((.14,.05,.02),6,.56))
wood=B((.04,.022,.01),(.15,.085,.04),rough=.9,scale=10)
rag=B((.025,.018,.015),(.11,.075,.05),rough=.95,scale=14,bump=.8)
M={
'zombie':('zombie/zombie.blend',{'Skin':B((.07,.085,.05),(.27,.28,.18),rough=.6,scale=7,wet=((.14,.006,.005),5,.55)),'Rags':B((.03,.02,.015),(.12,.075,.045),rough=.95,scale=14,bump=.8,wet=((.11,.005,.004),4,.55)),'Rags2':B((.025,.023,.03),(.085,.075,.085),rough=.95,scale=14,bump=.8),'Bone':bone,'Bloody':blood}),
'skeleton':('skeleton/skeleton_weak.blend',{'Bone':bone,'ChitinArmor':rag,'Fur':rag,'Silver':steel,'Leather':rag,'Steel':steel,'Wood':wood}),
'archer':('skeleton/skeletal_archer.blend',{'Bone':B((.11,.09,.07),(.44,.38,.28),rough=.55,scale=8,bump=.5),'ChitinArmor':B((.04,.02,.05),(.13,.07,.15),rough=.5,scale=10),'LegCloth':B((.06,.005,.006),(.2,.02,.02),rough=.95,scale=12),'Steel':steel,'Metal':steel,'Wood':wood,'Feathers':B((.3,.28,.25),(.5,.45,.4))}),
'knight':('skeleton/skeleton.blend',{'Bone':B((.05,.05,.055),(.24,.24,.25),rough=.5,scale=8,bump=.5),'ChitinArmor':B((.05,.055,.07),(.22,.24,.30),rough=.35,metal=.7,scale=9),'Fur':B((.02,.02,.03),(.07,.07,.1),rough=1,scale=20),'Steel':B((.15,.3,.5),(.5,.75,1),rough=.2,scale=6,emit=((.2,.5,1),1.2)),'Silver':steel,'Wood':wood}),
'imp':('goblin/goblin.blend',{'Skin':B((.10,.022,.014),(.34,.085,.045),rough=.5,scale=8,bump=.5),'Teeth':bone,'Rags':rag,'Black':B((1,.55,.1),(1,.7,.2),emit=((1,.5,.08),5)),'Gray':bone,'Stone':steel,'Wood':wood}),
'beetle':('antlion/antlion.blend',{'Chitin':B((.018,.022,.03),(.10,.12,.10),rough=.3,scale=9,bump=.7,wet=((.2,.07,.02),5,.6)),'Blood':blood}),
'boss':('minotaur/minotaur.blend',{'Fur':B((.012,.008,.008),(.085,.04,.03),rough=1,scale=26,bump=1),'Horns':bone,'Black':B((.03,.01,.01),(.1,.03,.02),rough=.3,emit=((1,.12,.02),.5)),'Skin':B((.09,.022,.016),(.26,.08,.055),rough=.5,scale=9,bump=.6),'SkinNoNormal':B((.09,.022,.016),(.26,.08,.055),rough=.5,scale=9),'Gold':B((.3,.15,.03),(.8,.5,.15),metal=.9,rough=.3),'RoughWood':wood,'Iron':steel,'Leather':rag,'Steel':steel}),
'grave':('cursed_grave/gravestone.blend',{'Stone':B((.05,.05,.06),(.24,.235,.25),rough=.85,scale=7,bump=.9,wet=((.03,.07,.02),4,.56))}),
'witch':('skeleton/skeletal_mage.blend',{'Bone':B((.13,.13,.10),(.48,.47,.36),rough=.55,scale=8,bump=.5),'ChitinArmor':B((.03,.06,.05),(.08,.18,.14),rough=.5,scale=10),'LegCloth':B((.01,.035,.03),(.04,.13,.10),rough=.95,scale=12),'Blade':steel,'Crystal':B((.1,1,.5),(.3,1,.7),emit=((.1,1,.45),9))})}
