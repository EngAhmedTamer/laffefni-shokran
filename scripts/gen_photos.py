# Generates src/data/photos.ts from verified Wikimedia Commons files.
# Every file below was taken from a Commons category or file page that names the
# location, viewed on a contact sheet, and checked to resolve at 960px and 1280/1920px.
# Run: python3 scripts/gen_photos.py
import hashlib, json, urllib.parse, pathlib

# id: (file, width, place_ar, place_en, author, license)
P = {
 # Dahab
 "dahab-lagoon": ("Blue Lagoon, Dahab, Egypt 2013-04-23 23-07.jpg",1751,"البلو لاجون، دهب","Blue Lagoon, Dahab","Charlieb4u2","CC BY-SA 3.0"),
 "dahab-lagoon-2": ("Blue Lagoon, Dahab, Egypt 2013-04-23 23-08.jpg",1756,"البلو لاجون، دهب","Blue Lagoon, Dahab","Charlieb4u2","CC BY-SA 3.0"),
 "dahab-bluehole": ("Blue Hole 2005.JPG",2272,"البلو هول، دهب","Blue Hole, Dahab","Unknown author","Public domain"),
 "dahab-bluehole-snorkel": ("Blue hole 1.jpg",4256,"البلو هول، دهب","Blue Hole, Dahab","Mohamed kamal 1984","CC BY-SA 4.0"),
 "dahab-bluehole-shore": ("Dahab - Egypte 07-2012 (7609718506).jpg",2784,"شاطئ البلو هول، دهب","Blue Hole shore, Dahab","Grand Parc – Bordeaux","CC BY-SA 2.0"),
 "dahab-abugalum": ("Ras Abu Galum 2020-03-20-15.jpg",5525,"محمية رأس أبو جالوم","Ras Abu Galum Protectorate","Alexey Komarov","CC BY-SA 4.0"),
 "dahab-kites": ("Dahab atmosphere.jpg",3543,"خليج دهب","Dahab bay","Mohamed Hozyen","CC BY-SA 4.0"),
 "dahab-mountains": ("Dahab panorama3.jpg",4134,"جبال دهب","Mountains above Dahab","Denis Polyakov","CC BY-SA 2.0"),
 "dahab-coast": ("Dahab - Costa - panoramio.jpg",2816,"ساحل دهب","Dahab coastline","Francesco Lo Bello","CC BY 3.0"),
 "dahab-lighthouse": ("Lighthouse Reef, Masbat Bay, Dahab 2020-03-01-1.jpg",5896,"شعاب اللايت هاوس، خليج مشربة","Lighthouse Reef, Masbat Bay","Alexey Komarov","CC BY-SA 4.0"),
 "dahab-threepools": ("Three Pools in Dahab.jpg",4160,"الثري بولز، دهب","Three Pools, Dahab","Hagar Magdy","CC BY-SA 4.0"),
 "dahab-eelgarden": ("CIMG2630 Galzins Garden Eel at Eel Garden, Dahab, Egypt (2693641328).jpg",1712,"الإيل جاردن، دهب","Eel Garden, Dahab","Tim Sheerman-Chase","CC BY 2.0"),
 "dahab-reef-fish": ("CIMG2602 Two Red Sea Bannerfish, Lighthouse Reef (2692870043).jpg",3648,"تحت الماء في اللايت هاوس","Underwater at Lighthouse Reef","Tim Sheerman-Chase","CC BY 2.0"),
 "dahab-reef-bream": ("CIMG2613 Twobar Seabream, Lighthouse Reef (2692852537).jpg",2513,"شعاب اللايت هاوس، دهب","Lighthouse Reef, Dahab","Tim Sheerman-Chase","CC BY 2.0"),
 # Sharm
 "sharm-goldbeach": ("Gold Beach at Ras Um Sid Bay.jpg",4871,"خليج رأس أم السيد، شرم الشيخ","Ras Um Sid Bay, Sharm El Sheikh","Serhio Magpie","CC BY 4.0"),
 "sharm-naama": ("Naama Bay promenade.jpg",1631,"ممشى خليج نعمة","Naama Bay promenade","Michael Botros","CC BY 4.0"),
 "sharm-rasmohammed": ("Ras Mohammed - panoramio.jpg",2832,"محمية رأس محمد","Ras Mohammed National Park","Ralf Houven","CC BY 3.0"),
 "sharm-rasmohammed-2": ("Ras Mohammed - panoramio (2).jpg",4000,"محمية رأس محمد","Ras Mohammed National Park","patano","CC BY-SA 3.0"),
 "sharm-mosque": ("MosqueSSH.jpg",4624,"مسجد الصحابة، السوق القديم","Al Sahaba Mosque, Old Market","Mike like0708","CC BY 4.0"),
 "sharm-maya": ("Бухта Шарм-эль-Майя.jpg",3792,"خليج شرم المية من الجو","Sharm El Maya bay from the air","74papa","CC0"),
 "sharm-barracuda": ("Baia dei Baracuda, senza barracuda.JPG",3264,"خليج على ساحل شرم الشيخ","A bay on the Sharm coast","Loppeglia Ale","CC BY-SA 4.0"),
 "sharm-naama-beach": ("Relax - panoramio.jpg",1500,"شاطئ خليج نعمة","Naama Bay beach","Pavlusha","CC BY-SA 3.0"),
 "sharm-tiran": ("Unnamed2 - panoramio (1061).jpg",5501,"شعاب جزيرة تيران","Reefs off Tiran Island","Andrei Bobrovsky","CC BY 3.0"),
 "sharm-tiran-2": ("Тиран.jpg",3264,"جزيرة تيران","Tiran Island","Taras-fedora-syn","CC BY-SA 4.0"),
 # Hurghada
 "hurg-marina": ("Hurghada Marina 2026 (25497).jpg",4000,"مارينا الغردقة","Hurghada Marina","Amr F. Nagy","Public domain"),
 "hurg-giftun": ("Giftun Island Egypte - panoramio (5).jpg",5184,"جزيرة الجفتون","Giftun Island","E v Schoonhoven","CC BY 3.0"),
 "hurg-giftun-2": ("Giftun Island Egypte - panoramio (2).jpg",5184,"جزيرة الجفتون","Giftun Island","E v Schoonhoven","CC BY 3.0"),
 "hurg-giftun-trip": ("Red Sea - Giftun Island trip (2744342120).jpg",2048,"رحلة الجفتون، الغردقة","Giftun Island trip, Hurghada","V Manninen","CC BY 2.0"),
 "hurg-boat": ("Hurghada boat trip 3.jpg",2400,"رحلة بحرية من الغردقة","Boat trip from Hurghada","Karelj","Public domain"),
 "hurg-sea": ("Hurghada (2429601781).jpg",2592,"بحر الغردقة","The sea off Hurghada","Jerome Bon","CC BY 2.0"),
 "hurg-sea-2": ("Hurghada (2429621493).jpg",2592,"بحر الغردقة","The sea off Hurghada","Jerome Bon","CC BY 2.0"),
 "hurg-dolphin": ("Red Sea dolphin (2743505015).jpg",3072,"دولفين قرب الجفتون","Dolphin near Giftun","V Manninen","CC BY 2.0"),
 "hurg-marina-night": ("Hurghada Marina, Red Sea. 25.jpg",1920,"مارينا الغردقة","Hurghada Marina","Sohilaali869","CC BY-SA 4.0"),
 "hurg-desert": ("Desert Hurghada - panoramio.jpg",6544,"صحراء الغردقة","Desert behind Hurghada","E v Schoonhoven","CC BY 3.0"),
 "hurg-wreck": ("Diver under the hull of the wreck of Miniya (El Mina wreck), Hurghada, Egypt.jpg",2000,"حطام المينا، الغردقة","El Mina wreck, Hurghada","Jouni Kuisma, DiveCodex.com","CC BY-SA 4.0"),
 # El Gouna
 "gouna-abutig": ("Abu Tig Marina – El Gouna 2023-04-08 d87d6ff2a9f0.jpg",4032,"مارينا أبو تيج، الجونة","Abu Tig Marina, El Gouna","Krille von Stralau","CC BY 4.0"),
 "gouna-abutig-2": ("Abu Tig Marina – El Gouna 2023-04-06 a7298450c81c.jpg",4032,"مارينا أبو تيج، الجونة","Abu Tig Marina, El Gouna","Krille von Stralau","CC BY 4.0"),
 "gouna-abutig-3": ("Abu Tig Marina – El Gouna 2023-07-20 80cb3d36fe12.jpg",2936,"مارينا أبو تيج، الجونة","Abu Tig Marina, El Gouna","Krille von Stralau","CC BY 4.0"),
 "gouna-panorama": ("El Gouna Abu Tig R07.jpg",8430,"بانوراما أبو تيج، الجونة","Abu Tig panorama, El Gouna","Marc Ryckaert","CC BY-SA 4.0"),
 "gouna-lagoon": ("El Gouna - panoramio (1).jpg",3648,"بحيرات الجونة","El Gouna lagoons","René Bongard","CC BY-SA 3.0"),
 "gouna-casacook": ("Casa Cook El Gouna 2023-07-17 57f434867a0d.jpg",4032,"فندق على شاطئ الجونة","A beach hotel in El Gouna","Krille von Stralau","CC BY 4.0"),
 "gouna-campus": ("El Gouna AmUniv.jpg",3040,"عمارة الجونة","El Gouna architecture","Marc Ryckaert","CC BY 3.0"),
 "gouna-yacht": ("Big Yacht in El Gouna, 2012.jpg",1900,"يخت في الجونة","A yacht in El Gouna","Maarten Visser","CC BY-SA 2.0"),
 "gouna-kite": ("El Gouna R11.jpg",4239,"شاطئ الكايت، الجونة","Kite beach, El Gouna","Marc Ryckaert","CC BY 3.0"),
 "gouna-kite-2": ("Kitesurfing in El Gouna, 2012.jpg",1900,"كايت سيرف في الجونة","Kitesurfing in El Gouna","Maarten Visser","CC BY-SA 2.0"),
 # Marsa Alam
 "ma-carnelia": ("Carnelia Beach, Marsa Alam (2232052889).jpg",1600,"شاطئ كارنيليا، مرسى علم","Carnelia Beach, Marsa Alam","Andrew A. Shenouda","CC BY 2.0"),
 "ma-carnelia-2": ("Carnelia Beach, Marsa Alam (2233035138).jpg",1600,"شاطئ كارنيليا، مرسى علم","Carnelia Beach, Marsa Alam","Andrew A. Shenouda","CC BY 2.0"),
 "ma-bay": ("Bucht bei Marsa Alam - panoramio.jpg",4000,"خليج قرب مرسى علم","A bay near Marsa Alam","wusel007","CC BY-SA 3.0"),
 "ma-abudabbab": ("AbuDabbab3Surface.jpg",3600,"شعاب أبو دباب","Abu Dabbab reef","Roland Unger","CC BY-SA 4.0"),
 "ma-abudabbab-reef": ("AbuDabbabHeaven1.jpg",3600,"تحت الماء في أبو دباب","Underwater at Abu Dabbab","Roland Unger","CC BY-SA 4.0"),
 "ma-anemone": ("AbuDabbab3RedAnemone.jpg",3493,"شعاب أبو دباب","Abu Dabbab reef","Roland Unger","CC BY-SA 4.0"),
 "ma-wadigemal": ("Diving in Wadi-al-Gamal-Nationalpark - panoramio.jpg",4000,"محمية وادي الجمال","Wadi El Gemal National Park","wusel007","CC BY-SA 3.0"),
 "ma-dugong": ("Dugong - profile.jpg",3264,"عروس البحر (الأطوم)، مرسى مريرة","Dugong, Marsa Murena","Alberto Scarani","CC BY-SA 3.0"),
 "ma-turtle": ("Marsa Murena Schildkröte dicht.JPG",4000,"سلحفاة بحرية، مرسى مريرة","Sea turtle, Marsa Murena","Wusel007","CC BY-SA 3.0"),
 "ma-elphinstone": ("Elphinstone Reef - Surface.jpg",2592,"شعاب إلفنستون","Elphinstone Reef","mattk1979","CC BY-SA 2.0"),
 "ma-hawksbill": ("Hawksbill turtle at Elphinstone Reef, Red Sea, Egypt (35150034493).jpg",3017,"سلحفاة صقرية، إلفنستون","Hawksbill turtle, Elphinstone","Derek Keats","CC BY 2.0"),
 # Siwa
 "siwa-shali": ("Shali Fortress015.jpg",5712,"قلعة شالي، سيوة","Shali Fortress, Siwa","Walaa","Public domain"),
 "siwa-shali-2": ("Shali Fortress001.jpg",4032,"قلعة شالي، سيوة","Shali Fortress, Siwa","Walaa","Public domain"),
 "siwa-shali-3": ("Shali Fortress010.jpg",4032,"قلعة شالي، سيوة","Shali Fortress, Siwa","Walaa","Public domain"),
 "siwa-amun": ("Aamon Temple, Siwa.jpg",5184,"معبد آمون، سيوة","Temple of Amun, Siwa","Elaaf Selim","CC BY-SA 4.0"),
 "siwa-oracle": ("Oracle Temple (coronation hall of Alexander).jpg",4608,"معبد الوحي، أغورمي","Oracle Temple, Aghurmi","Sara Nabih","CC BY-SA 4.0"),
 "siwa-cleopatra": ("Cleopatra bath Siwa07.jpg",4032,"عين كليوباترا، سيوة","Cleopatra Spring, Siwa","Walaa","Public domain"),
 "siwa-town": ("Architecture of Siwa00.jpg",4032,"عمارة سيوة","Siwa architecture","Walaa","Public domain"),
 "siwa-town-2": ("Architecture of Siwa03.jpg",4032,"بيوت سيوة","Houses of Siwa","Walaa","Public domain"),
 "siwa-town-3": ("Architecture of Siwa (36).jpg",4032,"سيوة","Siwa","Walaa","Public domain"),
 "siwa-sandsea": ("Great Sand Sea13.jpg",4032,"بحر الرمال الأعظم، سيوة","Great Sand Sea, Siwa","Walaa","Public domain"),
 "siwa-sandsea-2": ("Great Sand Sea22.jpg",5712,"بحر الرمال الأعظم","Great Sand Sea","Walaa","Public domain"),
 "siwa-sandsea-3": ("Great Sand Sea25.jpg",4032,"بحر الرمال الأعظم","Great Sand Sea","Walaa","Public domain"),
 # Alexandria
 "alex-port": ("Eastern Port, Alexandria - الميناء الشرقيه لمدينه الأسكندريه.jpg",2048,"الميناء الشرقي، الإسكندرية","Eastern Harbour, Alexandria","HadilAshour","CC BY-SA 4.0"),
 "alex-qaitbay": ("Citadel of Qaitbay.jpg",2560,"قلعة قايتباي","Citadel of Qaitbay","ZoologistLouca","CC BY-SA 4.0"),
 "alex-corniche": ("Alexandria Corniche , photo by Hatem Moushir 25.jpg",4928,"كورنيش الإسكندرية","Alexandria Corniche","Hatem Moushir","CC BY-SA 4.0"),
 "alex-corniche-2": ("Alexandria Corniche (2346973947).jpg",3020,"كورنيش الإسكندرية","Alexandria Corniche","Francisco Anzola","CC BY 2.0"),
 "alex-library": ("2007-05-024.jpg",2048,"مكتبة الإسكندرية","Bibliotheca Alexandrina","Argenberg","CC BY 2.0"),
 "alex-library-in": ("Alexandria library (4).jpg",6000,"قاعة القراءة، مكتبة الإسكندرية","Reading hall, Bibliotheca Alexandrina","Ahmedsalahemam","CC BY-SA 4.0"),
 "alex-montaza": ("Château de Montazah - Alexandrie - panoramio - youssef alam (1).jpg",1701,"قصر المنتزه","Montaza Palace","youssef_alam","CC BY 3.0"),
 "alex-montaza-2": ("Les hotels de Montazah - panoramio.jpg",1701,"حدائق المنتزه","Montaza gardens","youssef_alam","CC BY 3.0"),
 "alex-dusk": ("Alexandrie - panoramio (3).jpg",3264,"الإسكندرية وقت الغروب","Alexandria at dusk","youssef_alam","CC BY 3.0"),
 # Fayoum
 "fay-rayan": ("Wadi El-Rayyan, Fayoum, Egypt (3).jpg",5184,"وادي الريان، الفيوم","Wadi El Rayan, Fayoum","Mohamed Ouda","CC BY-SA 4.0"),
 "fay-magiclake": ("Magic Lake, Wadi El-Rayyan, Fayoum, Egypt 4.jpg",3278,"البحيرة المسحورة، وادي الريان","Magic Lake, Wadi El Rayan","Ibrahim El-Mezayen","CC BY-SA 4.0"),
 "fay-rayan-2": ("Wadi Elrayan.JPG",3872,"بحيرات وادي الريان","Wadi El Rayan lakes","Mohammed Moussa","CC BY-SA 4.0"),
 "fay-rayan-3": ("Picture of wadii elrayan view.jpg",2000,"وادي الريان","Wadi El Rayan","Mera emil","CC BY-SA 4.0"),
 "fay-hitan": ("The whales fossils at Wadi El-Hitan, Egypt 2017.jpg",5982,"حفريات الحيتان، وادي الحيتان","Whale fossils, Wadi El Hitan","AhmedMosaad","CC BY-SA 4.0"),
 "fay-hitan-2": ("Wadi Al-Hitan - Egypt.jpg",3872,"وادي الحيتان","Wadi El Hitan","Mohammed Moussa","CC BY-SA 4.0"),
 "fay-fennec": ("Fennec FOX - Valley of the Whales - Wadi al Hitan 2.jpg",5184,"ثعلب الفنك، وادي الحيتان","Fennec fox, Wadi El Hitan","Khaled Mokhtar","CC BY-SA 4.0"),
 "fay-tunis": ("Tunis village , photo by Hatem Moushir 4.jpg",4032,"قرية تونس، الفيوم","Tunis Village, Fayoum","Hatem Moushir","CC BY-SA 4.0"),
 "fay-tunis-2": ("Tunis village , photo by Hatem Moushir 10.jpg",4032,"قرية تونس، الفيوم","Tunis Village, Fayoum","Hatem Moushir","CC BY-SA 4.0"),
 # Luxor
 "lux-balloon": ("Balloon over Luxor, Egypt 09.jpg",5712,"بالونات فوق البر الغربي، الأقصر","Balloons over the West Bank, Luxor","Walaa","Public domain"),
 "lux-balloon-2": ("Balloon over Luxor, Egypt 16.jpg",5712,"بالونات الأقصر","Balloons over Luxor","Walaa","Public domain"),
 "lux-balloon-3": ("Balloon over Luxor (3403521447).jpg",4288,"بالون فوق الأقصر","Balloon over Luxor","Marcos Leal","CC BY 2.0"),
 "lux-aerial": ("Aerial Views of Luxor No 24..JPG",4288,"الأقصر من الجو","Luxor from the air","Badics","CC BY-SA 3.0"),
 "lux-hatshepsut": ("Abosenbel egypt 00 (20).jpg",5942,"معبد حتشبسوت، الدير البحري","Temple of Hatshepsut, Deir el-Bahari","Ahmedsalahemam","CC BY-SA 4.0"),
 "lux-kings": ("Flickr - Gaspa - Valle dei Re, panorama (2).jpg",2048,"وادي الملوك","Valley of the Kings","Francesco Gasparetti","CC BY 2.0"),
 "lux-kings-2": ("Flickr - Gaspa - Valle dei Re, panorama (5).jpg",2048,"وادي الملوك","Valley of the Kings","Francesco Gasparetti","CC BY 2.0"),
 "lux-temple-night": ("1550 bis 1070 v. Chr. ca. wurde der Tempel von Luxor erbaut. 17.jpg",6967,"معبد الأقصر ليلاً","Luxor Temple at night","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "lux-temple-2": ("1550 bis 1070 v. Chr. ca. wurde der Tempel von Luxor erbaut. 16.jpg",5577,"معبد الأقصر","Luxor Temple","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "lux-temple-3": ("1550 bis 1070 v. Chr. ca. wurde der Tempel von Luxor erbaut. 09.jpg",5882,"معبد الأقصر","Luxor Temple","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "lux-sphinxes": ("Avenue of the Sphinxes, Luxor Temple, Luxor, LG, EGY (48009672651).jpg",4032,"طريق الكباش","Avenue of Sphinxes","Warren LeMay","CC0"),
 "lux-karnak": ("Karnak19(js).jpg",1920,"معبد الكرنك","Karnak Temple","Jerzy Strzelecki","CC BY-SA 3.0"),
 "lux-karnak-2": ("Karnak Temple, Luxor, Egypt (2504848709).jpg",1600,"معبد الكرنك","Karnak Temple","eviljohnius","CC BY 2.0"),
 "lux-karnak-3": ("Karnak R15.jpg",4285,"معبد الكرنك","Karnak Temple","Marc Ryckaert","CC BY-SA 4.0"),
 "lux-karnak-4": ("Karnak R05.jpg",4855,"معبد الكرنك","Karnak Temple","Marc Ryckaert","CC BY-SA 4.0"),
 "lux-cruise": ("Monaco Nile cruise ship R02.jpg",4852,"باخرة نيلية","A Nile cruise ship","Marc Ryckaert","CC BY-SA 4.0"),
 "lux-cruise-2": ("Esmeralda Nile cruise ship R01.jpg",4717,"باخرة نيلية","A Nile cruise ship","Marc Ryckaert","CC BY-SA 4.0"),
 "lux-cruise-3": ("Medea Nile cruise ship R04.jpg",4852,"باخرة نيلية","A Nile cruise ship","Marc Ryckaert","CC BY-SA 4.0"),
 # Aswan
 "asw-feluccas": ("+Assuan war schon im Alten Ägypten ein wichtiger Grenzort zu Nubien. 08.jpg",5906,"فلوكة في نيل أسوان","Feluccas on the Nile, Aswan","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "asw-feluccas-2": ("+Assuan war schon im Alten Ägypten ein wichtiger Grenzort zu Nubien. 07.jpg",5906,"فلايك أسوان","Feluccas in Aswan","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "asw-nile": ("Aswan01(js).jpg",1920,"نيل أسوان","The Nile at Aswan","Jerzy Strzelecki","CC BY-SA 3.0"),
 "asw-nile-2": ("Aswan01(js)-1.jpg",1920,"نيل أسوان","The Nile at Aswan","Jerzy Strzelecki","CC BY-SA 3.0"),
 "asw-nile-3": ("Aswan Nile R57.jpg",3842,"نيل أسوان","The Nile at Aswan","Marc Ryckaert","CC BY-SA 4.0"),
 "asw-philae": ("1977 bis 1980 wurde der Tempelkomplex abgetragen und auf einer höher gelegenen Insel wieder aufgebaut. 03.jpg",5815,"معبد فيلة","Philae Temple","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "asw-philae-2": ("1977 bis 1980 wurde der Tempelkomplex abgetragen und auf einer höher gelegenen Insel wieder aufgebaut. 11.jpg",5906,"معبد فيلة","Philae Temple","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "asw-philae-3": ("1977 bis 1980 wurde der Tempelkomplex abgetragen und auf einer höher gelegenen Insel wieder aufgebaut. 12.jpg",5906,"معبد فيلة","Philae Temple","Holger Uwe Schmitt","CC BY-SA 4.0"),
 "asw-abusimbel": ("Abu Simbel Temple of Ramesses II (9794484445).jpg",3609,"معبد أبو سمبل الكبير","Great Temple of Abu Simbel","Gary Todd","CC0"),
 "asw-abusimbel-2": ("Abu Simbel Temple of Ramesses II (9794521783).jpg",1600,"معبد أبو سمبل","Abu Simbel","Gary Todd","CC0"),
 "asw-nubian": ("Camel ride in Nubia.jpg",6178,"قرية نوبية، أسوان","A Nubian village, Aswan","Bassant Meligy","CC BY-SA 4.0"),
 "asw-nubian-2": ("Pueblo Nubio-Aswan.jpg",3462,"القرية النوبية، أسوان","Nubian village, Aswan","Alberto-g-rovi","CC BY 3.0"),
 "nile-felucca": ("Felouque sur le Nil 11.jpg",2816,"فلوكة في النيل","A felucca on the Nile","René Hourdry","CC BY-SA 4.0"),
 "nile-sunrise": ("Leve soleil Nil.JPG",2476,"شروق على النيل","Sunrise on the Nile","Unknown author","CC BY-SA 3.0"),
 "nile-felucca-2": ("Falucca on Nile.jpg",1424,"فلوكة في النيل","A felucca on the Nile","PlusMinus","CC BY-SA 3.0"),
 # Nuweiba
 "nuw-beach": ("Egypt Sinai Nuweiba - panoramio (1).jpg",2816,"شاطئ نويبع","Nuweiba beach","Tanya Dedyukhina","CC BY 3.0"),
 "nuw-camp": ("Sinai-Nuweiba-106-Bay Resort-2009-gje.jpg",2856,"كامب على شاطئ نويبع","A beach camp in Nuweiba","Gerd Eichmann","CC BY-SA 4.0"),
 "nuw-camp-2": ("Sinai-Nuweiba-108-Bay Resort-2009-gje.jpg",2955,"شاطئ نويبع","Nuweiba shore","Gerd Eichmann","CC BY-SA 4.0"),
 "nuw-sunrise": ("Sunrise, Nuweibaa 00 (36).JPG",5184,"شروق الشمس في نويبع","Sunrise in Nuweiba","La Rosa","CC BY-SA 4.0"),
 "nuw-sunrise-2": ("Sunrise, Nuweibaa 00 (33).JPG",5184,"شروق الشمس في نويبع","Sunrise in Nuweiba","La Rosa","CC BY-SA 4.0"),
 "nuw-colored": ("Colored rocks 10.JPG",5184,"الصخور الملونة، نويبع","Coloured rocks, Nuweiba","Kamal Osama Elgazzar","CC BY-SA 4.0"),
 "nuw-mountain": ("Nuweiba mountain (45).JPG",2592,"جبال نويبع","Nuweiba mountains","Kamal Osama Elgazzar","CC BY-SA 4.0"),
 "nuw-coast": ("Nuweibaa, South Sinai00 (40).JPG",5184,"ساحل نويبع","Nuweiba coast","La Rosa","CC BY-SA 4.0"),
 # Ras Sudr
 "sudr-bay": ("Ras sudr bay - Egypt.jpg",1920,"خليج رأس سدر","Ras Sudr bay","HadilAshour","CC BY-SA 4.0"),
 "sudr-beach": ("Ras Sedr (7).jpg",4288,"شاطئ رأس سدر","Ras Sudr beach","El-Bakly","CC BY-SA 4.0"),
 "sudr-beach-2": ("Ras Sedr (3).jpg",4288,"شاطئ رأس سدر","Ras Sudr beach","El-Bakly","CC BY-SA 4.0"),
 "sudr-beach-3": ("Ras Sedr (4).jpg",4288,"رأس سدر","Ras Sudr","El-Bakly","CC BY-SA 4.0"),
 "sudr-resort": ("Ras Sedr (6).jpg",4288,"قرية سياحية في رأس سدر","A resort in Ras Sudr","El-Bakly","CC BY-SA 4.0"),
 # Ain Sokhna
 "sokhna-coast": ("SLK02789 HDR-1-2 AL Ain El sokhna - Suez.jpg",6000,"ساحل العين السخنة","Ain Sokhna coast","Sherif Louis Kamel","CC BY-SA 4.0"),
 "sokhna-2": ("Ain Sukhna (12861842905).jpg",3072,"العين السخنة","Ain Sokhna","Ahmed Helal","CC BY 2.0"),
 "sokhna-road": ("The road to shore red sea in ain elsokhna suiz Egypt.jpg",4000,"الطريق إلى شاطئ السخنة","The road to the Sokhna shore","Mahmoudehab416","CC BY-SA 4.0"),
 "sokhna-3": ("Ain Sokhna by Hatem Moushir 2.JPG",4928,"العين السخنة","Ain Sokhna","Hatem Moushir","CC BY-SA 3.0"),
 # North Coast
 "nc-sidiabdelrahman": ("Al Alamein Hotel.jpg",1900,"شاطئ سيدي عبد الرحمن","Sidi Abdel Rahman beach","Michelle Santos","CC BY-SA 4.0"),
 "nc-raselhekma": ("Ras Alhekma.Egypt1 - panoramio.jpg",2048,"رأس الحكمة، الساحل الشمالي","Ras El Hekma, North Coast","medo hamada","CC BY 3.0"),
 "nc-portomarina": ("Porto Marina (El Alamein).jpg",3072,"بورتو مارينا، العلمين","Porto Marina, El Alamein","TheEgyptian","CC BY-SA 3.0"),
 "nc-agiba": ("Ageba Beach - Marsa Matrouh.jpg",3920,"شاطئ عجيبة، مرسى مطروح","Agiba Beach, Marsa Matrouh","Hossam Tohamy","CC BY-SA 4.0"),
 "nc-matruh": ("Mersa Matruh Coast R01.jpg",4072,"ساحل مرسى مطروح","Marsa Matrouh coast","Marc Ryckaert","CC BY-SA 4.0"),
 "nc-alamein-sat": ("El Alamein, Egypt by Planet Labs.jpg",4802,"ساحل العلمين من القمر الصناعي","El Alamein coast by satellite","Planet Labs, Inc.","CC BY-SA 4.0"),
 "nc-matruh-port": ("Marsa Matrouh Porto.jpg",2048,"مرسى مطروح","Marsa Matrouh","Omar M Sokkar","CC BY-SA 4.0"),
 "nc-newalamein": ("New Alamein 1.jpg",4608,"أبراج العلمين الجديدة","New Alamein towers","Abdelrhman 1990","CC BY-SA 4.0"),
 "nc-sunset": ("MD.boualam casablanca beach sunset sidi abdel rahman.JPG",3216,"غروب في سيدي عبد الرحمن","Sunset at Sidi Abdel Rahman","Mohamed Boualam","CC BY 3.0"),
 # Cairo & Giza
 "giza-pyramids": ("All Gizah Pyramids-2.jpg",4240,"أهرامات الجيزة","The Giza pyramids","Ricardo Liberato","CC BY-SA 2.0"),
 "giza-pyramids-2": ("All Gizah Pyramids-3.jpg",4296,"أهرامات الجيزة","The Giza pyramids","Ricardo Liberato","CC BY-SA 2.0"),
 "giza-pyramids-3": ("BodyEditor ٢٠١٩٠٢١٤ ١٠١٤١٣٢٢٩.jpg",2560,"هضبة الأهرام","Giza plateau","Sara Adel Sayed","CC BY-SA 4.0"),
 # Activities & Sinai interior
 "act-snorkel": ("Dugong. Seekuh. Дюгонь. Rotes Meer.. DSCF1093WI.jpg",3672,"سنوركل في البحر الأحمر","Snorkelling in the Red Sea","Kora27","CC BY-SA 4.0"),
 "act-triggerfish": ("Красноморский ринекант Пикассо (Rhinecanthus aculeatus), Picasso-triggerfish, balistidae..DSCF2555WI.jpg",1623,"سمكة بيكاسو، البحر الأحمر","Picasso triggerfish, Red Sea","Kora27","CC BY-SA 4.0"),
 "act-unicorn": ("Naso elegans - Изящная рыба-носорог - Elegant unicornfish в Красном море DSCF8855WI.jpg",2231,"شعاب البحر الأحمر","Red Sea reef","Kora27","CC BY-SA 4.0"),
 "white-desert": ("A horse with the rocks.jpg",5184,"الصحراء البيضاء، الفرافرة","White Desert, Farafra","AmiraAdel93","CC BY-SA 4.0"),
 "white-desert-2": ("Mushroom rock at white desert.jpg",1920,"صخرة المشروم، الصحراء البيضاء","Mushroom rock, White Desert","Asgalal","CC BY-SA 4.0"),
 "white-desert-3": ("Desert blanc.jpg",3888,"الصحراء البيضاء","White Desert","Daniel Fafard","Public domain"),
 "white-desert-4": ("Oasis white desert.jpg",4252,"واحة قرب الصحراء البيضاء","An oasis near the White Desert","Ahmed Khalil","CC BY-SA 4.0"),
 "sinai-hike": ("Hiking on Mount Sinai.jpg",3872,"صعود جبل موسى","Hiking Mount Sinai","Florian Prischl","CC BY-SA 3.0"),
 "sinai-sunrise": ("Sunrise on Mount Sinai - Egypt.jpg",3456,"الشروق من قمة جبل موسى","Sunrise from Mount Sinai","Ibrahim El-Mezayen","CC BY-SA 4.0"),
 "sinai-sunrise-2": ("The first Ray of the Sun light.jpg",6034,"أول ضوء فوق جبال سيناء","First light over the Sinai mountains","Morhaf Kamal Aljanee","CC BY-SA 4.0"),
 "sinai-mountain": ("Mont Sinaï - Egypte 07-12 (7597087104).jpg",2784,"جبل موسى","Mount Sinai","Grand Parc – Bordeaux","CC BY-SA 2.0"),
 "sinai-safari": ("Safari in South Sinai.jpg",5162,"سفاري في جنوب سيناء","Safari in South Sinai","Abdelrahman Abdelazeem","CC BY-SA 4.0"),
 "desert-egypt": ("Desert in Egypt - panoramio (1).jpg",3648,"صحراء البحر الأحمر","Eastern Desert","The Erica Chang","CC BY 3.0"),
}

def url_parts(name):
    n = name.replace(' ', '_')
    h = hashlib.md5(n.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(n, safe='')
    # Commons keeps commas/parentheses escaped in thumbnail paths consistently with quote()
    return f"{h[0]}/{h[:2]}/{enc}", enc

out = []
for pid, (f, w, par, pen, by, lic) in P.items():
    path, enc = url_parts(f)
    out.append({"id": pid, "path": path, "name": enc, "w": w, "place": {"ar": par, "en": pen}, "by": by, "license": lic,
                "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(f.replace(' ', '_'))})

ts = """// AUTO-GENERATED by scripts/gen_photos.py — do not edit by hand.
// Real, location-verified photographs from Wikimedia Commons (see /credits in the app).
import type { PhotoRecord } from './types';

export const PHOTOS: Record<string, PhotoRecord> = """ + json.dumps({o['id']: o for o in out}, ensure_ascii=False, indent=1) + ";\n"
pathlib.Path(__file__).resolve().parent.parent.joinpath('src/data/photos.ts').write_text(ts, encoding='utf-8')
print(len(out), 'photos')
