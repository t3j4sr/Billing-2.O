// ── HSN → GST Rate Mapping ────────────────────────────────────────────────────
const HSN_GST_MAP = {
    "4811": 18,
    "48119099": 18,   // Coated/uncoated paper rolls, ECG/thermal paper
    "3006": 5,
    "30067000": 5,    // Pharmaceutical goods, ultrasound gels
    "9018": 5,
    "40151900": 5,
    "90192010": 5,
    "39232100": 18,
    "96121090": 18,
    "48219010": 18,
    "4810": 18,
    "5803": 12,
    "4823": 18,
    "4803": 18,
};

const BUYERS_DATABASE = [
    {
        "name": "Maharaja Agrasen Hospital",
        "address": "Padmanabhanagar, \n Bangalore",
        "gst": "29AAATA3881B2ZX",
        "custom_prices": {
            "ECG Gel 5kg": 350,
            "ECG paper BPL 9108": 275,
            "TMT Paper A4": 620,
            "Ultrasound Roll Sony Type-I": 450,
            "PPT Thermal Roll 55x20": 40,
            "EEG Paste Ten20": 1650
        }
    },
    {
        "name": "AH DIAGNOSTIC CENTRE",
        "address": "#412,SHOP NO,13&14,\n Kosigehalli Mian Road, Ayyappa Nagar, \nBangalore-560036.",
        "gst": "",
        "custom_prices": {
            "ECG Electrode Raxon": 3.75,
            "ECG Paper MagicR 105x20": 72
        }
    },
    {
        "name": "Altius Sripada Hospitals LLP",
        "address": "#511, 4th block, 1st stage,\n HBR Layout, \nBangalore-43",
        "gst": "29ABVFA4513C1ZF",
        "custom_prices": {
            "ECG paper BPL 9108": 275,
            "TMT Paper A4": 620,
            "Ultrasound gel 5kg": 360,
            "Ultrasound Roll Sony Type-V": 900,
            "ECG Paper Mac 1200": 340
        }
    },
    {
        "name": "Altius Hospitals Pvt.Ltd",
        "address": "#6/63, 59th cross, 4th block,\n Rajajinagar, Opp MEI Polytechnic, \nBangalore-10",
        "gst": "29AAICA9499C1Z5",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 475,
            "NST Paper Huntleigh": 275,
            "ECG Roll Bionet": 180
        }
    },
    {
        "name": "Apoorva Diagnostics",
        "address": "#193/608, 60ft Main road, BEMl Layout, \n5th stage, R R nagar, \nBangalore-98",
        "gst": "",
        "custom_prices": {
            "ECG Paper 9108 D": 250,
            "Ultrasound gel 5kg": 375,
            "TMT Paper A4": 650,
            "ECG Electrode Raxon": 3.4
        }
    },
    {
        "name": "Apoorva Super Speciality Medical centre",
        "address": "#180, ground floor,\nJayanagar 4th T Block \nBangalore-41",
        "gst": "",
        "custom_prices": {
            "ECG Electrode Medico": 3.6,
            "TMT Paper A4 glossy": 800,
            "Examination gloves nitrile": 250,
            "Ultrasound Roll Sony Type-V": 900
        }
    },
    {
        "name": "Arekere Lifecare Diagnostic & Multispeciality clinic",
        "address": "#45, Jai Hanuman Nagar,\nSai Baba Temple Road, Opp. Post office,\nArekere, \nBangalore-560076.",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 460,
            "Ultrasound gel 5kg": 340,
            "TMT Paper A4": 650,
            "ECG Paper Bionet 210x20": 190,
            "ECG Electrode Raxon": 3.5
        }
    },
    {
        "name": "Atreum Hospitals Pvt. Ltd",
        "address": "# 916D 80ft.road,\n Ideal Homes Township, \n RajaRajeshwari Nagar, \nBangalore-98 ",
        "gst": "29AAQCA0059G2ZI",
        "custom_prices": {
            "Garbagae Cover Small Yellow": 38,
            "Garbage Cover Small Green": 38,
            "Garbage Cover Small Red": 38,
            "Garbage Cover Ex.Large Yellow": 71,
            "Garbage Cover Ex.Large Red": 71,
            "Garbage Cover Ex.Large Green": 71,
            "Garbage Cover Small Blue": 38
        }
    },
    {
        "name": "Aashraya Health Care",
        "address": "1365,1st floor,Sarakki Gate,\n JP Nagar 1st phase,\nBangalore -78\n ",
        "gst": "",
        "custom_prices": {
            "TMT Paper A4": 550,
            "TMT Electrode Vimed": 3.6,
            "ECG Paper BPL 6208view": 54
        }
    },
    {
        "name": "BMS Hospital Trust",
        "address": "#618, opp.BMS Engineering College, \nBull Temple road, Basavanagudi, \nBengaluru-19 ",
        "gst": "29AAATB9031C1Z1",
        "custom_prices": {}
    },
    {
        "name": "M/s Brains Pharma,",
        "address": "#192,Ground Floor,T Mariyappa Road, \n Lalbagh Siddapura, JayaNagar 1st Block, \nBangalore-560011",
        "gst": "29AAGCB6549N1ZY",
        "custom_prices": {
            "EEG Paste Ten20": 1650,
            "ECG Paper 9108 D": 275,
            "BPL Defib 57*15 Relife-900": 50
        }
    },
    {
        "name": "Brindhavvan Areion Hospital Pvt Ltd",
        "address": "#17,4th Main ,Chamrjpet,\n Bangalore-560018",
        "gst": "29AAMCA1315K1ZL",
        "custom_prices": {
            "Ultrasound Roll Sony-84s": 460,
            "Ultrasound Roll Sony Type-I": 455,
            "ECG Paper Nihon kohden 210x140": 330,
            "NST Paper BPL": 190,
            "Glossy Paper 135gsm": 260,
            "ECG Paper Nihon Kohden 50x100x200": 130
        }
    },
    {
        "name": "Celara Diagnostics Pvt Ltd",
        "address": "#24, south end road, \n Basavangudi, \n Bangalore-04",
        "gst": "",
        "custom_prices": {
            "NuPrep Gel [LOT-1420, 2027-02-01]": 1240,
            "Spirosafe Spirometry [BNO-SLMJA024, DEC 2028]": 7,
            "ECG Paper Mac 1200": 385,
            "Ultrasound Roll Sony Type-I": 445,
            "Garbage Cover Black (large)": 60,
            "Garbage Cover Black (small)": 33,
            "TMT Paper Case-12": 480,
            "ECG Paper Bionet 210x20": 180,
            "Wax Ribbon 55mmx74 mtr [LOT-031068010]": 100,
            "Bar Code Label 50mm x 30 mm": 300
        }
    },
    {
        "name": "Chord Road Hospital Pvt.Ltd",
        "address": "#100/101, LIC Colony, Near Shankar Mutt, \n West of Chord road, Basaveshwar Nagar, \nBangalore-79",
        "gst": "29AABCC6510D2Z1",
        "custom_prices": {
            "ECG Paper Defib 50x20": 40,
            "Ultrasound Gel 250ml": 23,
            "ECG Paper Mac 1200": 340,
            "Ultrasound Roll Sony Type-V": 925,
            "ECG Paper Mac 400": 175,
            "NST Paper BPL": 190,
            "TMT Paper A4": 650,
            "PPT Thermal Roll 57x20": 32
        }
    },
    {
        "name": "M/s. Cura Hospitals",
        "address": "#18, Doddakallasandra Indl. Area, \n Kanakapura main road, Uttarahalli Hobli, \n Konankunte cross, \n Bangalore-62 ",
        "gst": "29ABCFA3084B1ZS",
        "custom_prices": {
            "ECG Paper Mac 1200": 350,
            "Nihon Kohden 210x140": 330,
            "Ultrasound Roll Sony Type-I": 470,
            "ECG Paper Defib 50x20": 40,
            "NST Paper Philips": 190
        }
    },
    {
        "name": "Cura Hospitals (A unit of Ambara)",
        "address": "#1, Bethal St, HRBR Layout,  2nd block,\n Opp. East gate of Jal Vayu Vihar Kalyan Nagar, \n Kammanahalli, Bangalore-560043",
        "gst": "29ABCFA3084B1ZS",
        "custom_prices": {
            "Ultrasound Roll Sony Type-V": 900,
            "ECG Paper Bionet 210x20": 180,
            "Nihon Kohden 210x140": 330
        }
    },
    {
        "name": "Deepasri Multispecialities Hospital",
        "address": "#82&83, Surabhi Nagar,\n JP Nagar 8th Phase, Near BK Circle, \nJambhusavari Dinne Road, \n Bangalore-76 ",
        "gst": "29AKFD7093A12C",
        "custom_prices": {
            "ECG Paper Mac 400": 175
        }
    },
    {
        "name": "Digvish Hospital",
        "address": "#51/3, 11th cross, BSK 1st stage 2nd block, \n Near Shankarnag Circle, Ashoknagar, \n Bangalore-50",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 460,
            "ECG paper BPL 9108": 275,
            "ECG Paper Bionet 210x20": 200,
            "Maestros CTG Paper (112x100x150sheets)": 180
        }
    },
    {
        "name": "Diagnostic Point",
        "address": "Konankunte cross, \n Bangalore",
        "gst": "",
        "custom_prices": {
            "ECG Roll 6108T": 40,
            "Ultrasound Roll Sony Type-I": 475,
            "Ultrasound gel 5kg": 375
        }
    },
    {
        "name": "Dhee Hospitals (A unit of Dhee Health Pvt.Ltd)",
        "address": "Narayana Nagar 1st block, \n Kanakpura Road,Doddakallsandra 1st stage, \n Bangalore-560062",
        "gst": "",
        "custom_prices": {}
    },
    {
        "name": "Evexia Diagnostics centre",
        "address": "#80, Nandi rathna complex, \n BTM Layout 6th stage, \n Bangalore-76",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 475,
            "Ultrasound gel 5kg": 375,
            "ECG Paper Mac 2000": 360,
            "ECG Electrode Vimed": 3.75
        }
    },
    {
        "name": "ExcelCare Health Alliance Pvt.Ltd",
        "address": "#3/2, Excelcare Hospital \n 27th Cross, Banashankari 2nd stage, \n Bangalore-560070",
        "gst": "29AAGCE9200M1ZB",
        "custom_prices": {
            "ECG paper BPL 9108": 375,
            "ECG Paper MAC 1200/1600": 1050,
            "Ultrasound Roll Sony Type-V": 950
        }
    },
    {
        "name": "Sri Maruthi Pharma",
        "address": "Kengeri \n Bangalore",
        "gst": "29BNGPS0853R1Z3",
        "custom_prices": {
            "ECG Paper Mac 1200": 775,
            "ECG Gel 5kg": 350,
            "Ultrasound gel 5kg": 375,
            "Ultrasound Roll Sony Type-I": 450
        }
    },
    {
        "name": "Shishira Speciality Centre",
        "address": "Opp. Kamakya theatre, Banshankari 3rd stage, \n Bangalore-560085",
        "gst": "",
        "custom_prices": {
            "TMT Paper A4": 650,
            "ECG Electrode Raxon": 3.5
        }
    },
    {
        "name": "Indus Diagnostics And Imaging Pvt. Ltd",
        "address": "#325, 8th main road, 7th cross, \n BTM 2nd Stage, BTM Layout, \n Bangalore-76",
        "gst": "",
        "custom_prices": {
            "ECG Paper MagicR 105x20": 80,
            "Ultrasound Roll Durico Type-V": 695,
            "Ultrasound gel 5kg": 340
        }
    },
    {
        "name": "Kanishka Diagnostic & Research Centre",
        "address": "Sri Krishna complex, Gaurav nagar, \n Kothnur Dinne main road, J P Nagar, \n Bangalore- 560078",
        "gst": "",
        "custom_prices": {
            "ECG Paper 9108 D": 270,
            "Ultrasound Roll Sony Type-I": 500,
            "Ultrasound gel 5kg": 370
        }
    },
    {
        "name": "WellNxt Diagnostics",
        "address": "403,22nd cross Rd, Sector 2, \n Parangi Palya, BDA Layout, \n HSR Layout,Bengaluru-560102.",
        "gst": "",
        "custom_prices": {
            "Wax Ribbon 55mmx74 mtr [LOT-031068010]": 320,
            "TMT Paper A4": 650,
            "Ultrasound gel 5kg": 375,
            "Barcode Label 50x25": 300,
            "ECG Electrode Raxon": 3.4,
            "Ultrasound Roll Durico Type-V": 695
        }
    },
    {
        "name": "Lifeline Medical System",
        "address": "#2/A, 5th main, 5th cross,3rd block, \n Behind Ganesha temple, \n Nandhini Layout,  \n Bangalore-560096",
        "gst": "29CCZPS1208K1ZT",
        "custom_prices": {
            "Ultrasound gel 5kg": 325,
            "ECG paper BPL 9108": 175,
            "ECG Paper 9108 D": 185,
            "ECG Paper Bionet 210x20": 150
        }
    },
    {
        "name": "Magnus Diagnostic Centre",
        "address": "No.81,80 Feet Road, New  Friends Colony, \n Koramangala 4th Block, Koamangala, \n Bangalore-560034. ",
        "gst": "",
        "custom_prices": {
            "Ultrasound gel 5kg": 350,
            "Ultrasound Roll Sony Type-V": 950
        }
    },
    {
        "name": "Manyashree Diagnostics",
        "address": "#286/B, 12th Cross \n Ideal HomesTownship \n RR Nagar,Bangalore-98 ",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 460,
            "ECG Paper Mac 1200": 340
        }
    },
    {
        "name": "Mark Diagnostics",
        "address": "Girinagar, \n Bangalore",
        "gst": "",
        "custom_prices": {
            "TMT Paper A4 glossy": 1000,
            "Ultrasound Roll Sony Type-I": 475,
            "Ultrasound gel 5kg": 350,
            "ECG Paper 80x20": 58
        }
    },
    {
        "name": "Popular Care Surgicals",
        "address": "Near Total gas, ground floor,#109, \n 7th main road,3rd block,Basaveshvara Nagar \n Bangalore-560079 \n DL No: KA-B42-163950/KA-B42-163951",
        "gst": "29AAVFP2082L1ZF",
        "custom_prices": {
            "TMT Paper A4": 550,
            "ECG Paper 9108 D": 200,
            "ECG Gel 250ml": 19.5,
            "ECG Paper 6108t": 32,
            "Ultrasound Gel 250ml": 20.5,
            "ECG Paper 80x20mm": 43,
            "ECG paper BPL 9108": 200,
            "ECG Paper Mac 1200": 260
        }
    },
    {
        "name": "Medray Diagnostic Centre",
        "address": "#962, 12th Main road, \n Opp to Lakeme salon,Doopanahalli, \n Indiranagar,Bangalore-560008",
        "gst": "",
        "custom_prices": {
            "Mouth piece (Spirometer tubes)": 7,
            "ECG Electrode Raxon": 3.5,
            "ECG paper BPL 9108": 270,
            "Ultrasound gel 5kg": 375
        }
    },
    {
        "name": "Medray Superspeciality Hospital",
        "address": "#114/1, Malleshpalya Main road, \n New Tippasandra Post, \n Bangalore-560075",
        "gst": "29AALCM4090Q1ZK",
        "custom_prices": {
            "ECG Paper Bionet 210x20": 180
        }
    },
    {
        "name": "Sri Gavisiddeshwara hospital,",
        "address": "Dr. Sharanu Deva Reddy \n Sri Gavisiddeshwara hospital, \n Opp. HDFC Bank, Kushtagi road, \n Sindhanur, Raichur Dist -584128 \n Ph. No: 9916125030 ",
        "gst": "",
        "custom_prices": {
            "ECG Paper 9108 D": 330
        }
    },
    {
        "name": "Phoenix Speciality Clinic",
        "address": "1st floor, #72, TSN Arcade, \n 28th main, Beside Karnataka Bank, \n 9th block, Jayanagar,Bangalore-69 ",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 475,
            "ECG Paper Mac 2000": 340
        }
    },
    {
        "name": "Vijaya Pharma",
        "address": "#2184, G/F, 3rd stage,\n Vishveshwaraiah Bus stop,\n Bangalore-56",
        "gst": "29AAPPV4630G1Z7",
        "custom_prices": {
            "Surgical Spirit 5Kg": 650,
            "MedRub Sanitizer 5L": 710,
            "ECG Gel 5kg": 365
        }
    },
    {
        "name": "M/s. Care Medicaids",
        "address": "#38/A, Sriranganagara, 3rd cross, \n Near 100ft road, Banashankari 3rd stage,\n Bangalore-560085",
        "gst": "29AQZPV9003F1Z1",
        "custom_prices": {
            "ECG Roll 110x20": 90,
            "ECG Paper 9108D": 185,
            "Ultrasound Gel 5kg": 340,
            "ECG Gel 5kg": 340,
            "ECG Roll Bionet": 150,

        }
    },

    {
        "name": "Rakshitha Diagnostic Centre",
        "address": "Near Jayaprakash Narayan Park, \n Pipeline road, Vijayanagar, \n Bangalore-560040",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 480,
            "Ultrasound gel 5kg": 375,
            "ECG Paper 80x20": 55
        }
    },
    {
        "name": "Aura Diagnostics",
        "address": "Opp to Avalhalli, BDA Park bus stop, \n Above HDFC Bank \n Girinagar \n Bangalore-560085",
        "gst": "",
        "custom_prices": {
            "Glossy Paper 135gsm": 275,
            "Ultrasound gel 5kg": 365,

        }
    },
    {
        "name": "Reha Diagnostic Laboratory (Scan)",
        "address": "#15/A, Old Police station road, \n Next to Surabhi Hotel, Konanakunte \n Bangalore-62 ",
        "gst": "",
        "custom_prices": {
            "Ultrasound Gel 250ml": 120,
            "Ultrasound gel 5kg": 360,
            "Examination gloves nitrile": 250,
            "Bar Code Label 50mm x 30 mm": 300,
            "Bar code WAX Ribbon 55Mx300mm": 400,
            "ECG Paper MagicR 105x20": 90,
            "ECG Electrode Raxon": 3.6
        }
    },
    {
        "name": "GL Marketing",
        "address": "13/441 Balachandra Memorial Road \n Nochully post, Kuzhalmannam \n Palakkad, Kerala -678702 ",
        "gst": "32AAWPL0948E1ZM",
        "custom_prices": {}
    },
    {
        "name": "SANJEE Diagnostics & HealthCare",
        "address": "4th T Block Jayanagar \n Bangalore-560041 ",
        "gst": "",
        "custom_prices": {
            "Glossy Paper KENT 180gsm": 260
        }
    },
    {
        "name": "Sanjeevini Medlife Hospitals India Pvt Ltd",
        "address": "#760, 7th main, Last bus stop, \n Near Swimming pool, Mahalakshmi Layout, \n Bangalore-86",
        "gst": "29AANCS6488A2ZU",
        "custom_prices": {
            "ECG Paper BPL 6208view": 58,
            "Thermal Roll 79x25": 60,
            "Ultrasound Roll Sony Type-I": 470,
            "ECG Paper Philips PageWriter": 280,
            "Glossy Paper 135gsm": 275,
            "Barcode Label 50x25 (5000/roll)": 560,
            "Wax Ribbon (110x300mm)": 260
        }
    },
    {
        "name": "Sharavathi Medicals",
        "address": "#1133/F, Service Road, \n RPC Layout, Vijayanagar II Stage, \n Bangalore",
        "gst": "29AACCS0856K1Z1",
        "custom_prices": {
            "ECG Paper Mac 2000": 780,
            "ECG Paper 80x20mm": 58,
            "NST Paper Corrometrics": 400
        }
    },
    {
        "name": "Shivashakti Multispecialty Hospital",
        "address": "12/2B Nagadevanahalli, Kengeri Hobli, \n Bangalore-56",
        "gst": "29BGHPS4093M1ZJ ",
        "custom_prices": {}
    },
    {
        "name": "Shreya Hospital",
        "address": "Kengeri Satellite Town, \n Bangalore-56 ",
        "gst": "",
        "custom_prices": {
            "Bedrolls 2 kg": 410,
            "Ultrasound gel 5kg": 350,
            "ECG Paper MagicR 105x20": 84
        }
    },
    {
        "name": "Siddhi Diagnostics",
        "address": "Girish Scan Centre \n #1/B, 1st floor,3rd stage, \n Basaveshwaranagar, \n Bangalore-560079 ",
        "gst": "",
        "custom_prices": {
            "Ultrasound Gel 250ml": 23.5
        }
    },
    {
        "name": "SS Sparsh Hospital",
        "address": "Ideal Homes Township, \n RR Nagar, Mysore road, \n Bangalore-560098",
        "gst": "29AAICS6819E1Z1",
        "custom_prices": {
            "ECG Gel 250ml": 24,
            "ECG Electrode Medico": 4.22,
            "ECG Paper Mindray": 340,
            "ECG Paper 50x20": 40,
            "ECG Paper for Philips Defib": 275,
            "ECG Paper 9108 D": 340,
            "Ultrasound Roll Durico Type-V": 700
        }
    },
    {
        "name": "Shiva and Shiva Orthopaedic Hospital Pvt.Ltd",
        "address": "24(P) and 28/1(P), Divyasree Avance, \n Hennur Road, Hennur Village, \n Bangalore-560043",
        "gst": "29AAICS6819E1Z1",
        "custom_prices": {}
    },
    {
        "name": "NA-WIN Healthcare Pvt.Ltd",
        "address": "1590, Nandi , 1st floor, 1st phase 5th stage,  \n Near SBI bank, BEML Layout,  \n Rajarajeshwari Nagar \n Bangalore-98",
        "gst": "29AAHCN6682M1ZL",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 465,
            "ECG Electrode Raxon": 3.5,
            "ECG Roll Bionet": 160,
            "Ultrasound gel 5kg": 350
        }
    },
    {
        "name": "Supra Diagnostics",
        "address": "#334,3rd Stage, 4th Main, \n Basaveswara Nagar, \n Bangalore-560079 \n",
        "gst": "",
        "custom_prices": {
            "Glossy Paper 135gsm": 270
        }
    },
    {
        "name": "Trustwell Hospitals Private Limited",
        "address": "No.5, Charndrika Trade Centre, \n JC Road \n Bangalore-02",
        "gst": "29AAGCT7442Q1ZG",
        "custom_prices": {
            "EEG Paste Ten20": 1745,
            "ECG Paper Mac 1200": 825,
            "Glossy Paper 135gsm": 208,
            "ECG Paper 9108 D": 330,
            "Ultrasound gel 5kg": 360,
            "TMT Paper A4 glossy": 1030,
            "ECG Paper Mac 2000": 825
        }
    },
    {
        "name": "Yogananda Multi-speciality Hospital",
        "address": "#371,MK Puttalingaiah road, \n Padmanabhanagar \n Bangalore-560070",
        "gst": "29AABFY3436F1Z3",
        "custom_prices": {
            "Garbage Cover Black (Ex. Large)": 75,
            "Garbage Cover Black (small)": 35,
            "Garbage Cover Red (Large)": 130,
            "Garbage Cover yellow (Large)": 130,
            "Garbage Cover yellow (small)": 130,
            "Garbage Cover Blue (Large)": 130
        }
    },
    {
        "name": "Shree Mathru Lifecare Diagnostics Centre",
        "address": "#1865/3, 1st H Main, D Block, \n 2nd stage, Rajajinagar, \n Bangalore-10",
        "gst": "",
        "custom_prices": {
            "ECG paper BPL 9108": 270,
            "ECG Roll Bionet": 190,
            "TMT Paper A4": 650,
            "Ultrasound gel 5kg": 375,
            "ECG Paper BPL 6208view": 58,
            "ECG Electrode Raxon": 3.4
        }
    },
    {
        "name": "Surya Residency",
        "address": "Uttarahalli main road\nBangalore-61",
        "gst": "",
        "custom_prices": {
            "Examination gloves nitrile": 225
        }
    },
    {
        "name": "Apoorva Omega Diagnostics and Healthcare",
        "address": "1st Floor Angada Building,\nKanakapura Road,\nThalagattapura,\nBengaluru-560062.",
        "gst": "",
        "custom_prices": {
            "Photo Glossy paper JMD 135gsm (100 sheets)": 250,
            "ECG Roll Bionet": 200,
            "Ultrasound Gel 5kg": 360
        }
    },
    {
        "name": "Kshema Multi-Speciality Hospital",
        "address": "#3.52/1,24th main road,\nJ P Nagar,5th phase,\nBengaluru-78",
        "gst": "",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 485
        }
    },
    {
        "name": "Neighbourhood Hosp.Pharma (J.P Nagar)",
        "address": "#9, Wilson Garden hbs, RBI Layout,\nKothanoor main, J.P Nagar 7th phase\nBangalore-78",
        "gst": "29AADCN8686R1Z7",
        "custom_prices": {
            "Ultrasound Roll Sony Type-I": 475,
            "ECG Paper MAC 1200": 350,
            "ECG Paper Philips Page writer(100 sheets)": 250,
            "PPT Roll 78x50": 95
        }
    },
    {
        "name": "New Marvell Healthcare and Diagnostic",
        "address": "#21/1A,First floor,MS Plaza\nGottigere,Above Chroma Showroom\nBannerghatta Road,560076",
        "gst": "",
        "custom_prices": {
            "Glossy Paper 135gsm (4803)": 250
        }
    },
    {
        "name": "Pathway Hospital",
        "address": "#1280, survey number 30/2,\nUttarahalli-Kengari main road,\nChennasandra,\nBangalore-98",
        "gst": "29AALCP6729P1ZD",
        "custom_prices": {
            "PPT Thermal Roll 55x20mm": 36,
            "Ultrasound Roll Sony Type-I": 475
        }
    },
    {
        "name": "Raksha Hospital",
        "address": "AGS Layout\nBengaluru.",
        "gst": "",
        "custom_prices": {
            "ECG Paper 9108": 275
        }
    },
    {
        "name": "Tattva Diagnostic Solutions",
        "address": "#7, Muddinapalya main road,\nGroud D Layout, Annapurneshwari nagar,\nBangalore-560091",
        "gst": "29ABFCS4562E2Z5",
        "custom_prices": {
            "ECG Roll 6208 view": 63,
            "TMT Paper A4": 620,
            "ECG Paper MAC 400": 185
        }
    }
];

const PRODUCTS_DATABASE = [
    {
        "name": "Bar Code Label 50mm x 30 mm",
        "hsn": "48219010",
        "gst": 18,
        "price": 300,
        "cost_price": 145
    },
    {
        "name": "MedRub Sanitizer 5L",
        "hsn": "38089400",
        "gst": 18,
        "price": 890,
        "cost_price": 750
    },
    {
        "name": "Bar code WAX Ribbon 55Mx300mm",
        "hsn": "9612",
        "gst": 18,
        "price": 400,
        "cost_price": 0
    },
    {
        "name": "Barcode Label 50x25",
        "hsn": "48219010",
        "gst": 18,
        "price": 300,
        "cost_price": 0
    },
    {
        "name": "Barcode Label 50x25 (5000/roll)",
        "hsn": "48219010",
        "gst": 18,
        "price": 560,
        "cost_price": 0
    },
    {
        "name": "Bedrolls 2 kg",
        "hsn": "4818",
        "gst": 18,
        "price": 410,
        "cost_price": 280
    },
    {
        "name": "BPL Defib 57*15 Relife-900",
        "hsn": "4811",
        "gst": 18,
        "price": 50,
        "cost_price": 0
    },
    {
        "name": "ECG Electrode Raxon",
        "hsn": "90189011",
        "gst": 5,
        "price": 3.8,
        "cost_price": 2.75
    },
    {
        "name": "Surgical Spirit 5Kg",
        "hsn": "34049020",
        "gst": 18,
        "price": 650,
        "cost_price": 550
    },
    {
        "name": "ECG Electrode Medico",
        "hsn": "90189011",
        "gst": 5,
        "price": 4.22,
        "cost_price": 0
    },
    {
        "name": "ECG Gel 250ml",
        "hsn": "30067000",
        "gst": 5,
        "price": 24,
        "cost_price": 16
    },
    {
        "name": "ECG Gel 5kg",
        "hsn": "30067000",
        "gst": 5,
        "price": 350,
        "cost_price": 235
    },
    {
        "name": "ECG Paper 50x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 40,
        "cost_price": 0
    },
    {
        "name": "ECG Paper 6108t",
        "hsn": "48119099",
        "gst": 18,
        "price": 32,
        "cost_price": 0
    },
    {
        "name": "ECG Paper 80x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 55,
        "cost_price": 0
    },


    {
        "name": "ECG Paper 9108 D",
        "hsn": "48119099",
        "gst": 18,
        "price": 330,
        "cost_price": 130
    },
    {
        "name": "ECG Paper Bionet 210x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 180,
        "cost_price": 0
    },
    {
        "name": "ECG Paper BPL 6208view",
        "hsn": "48119099",
        "gst": 18,
        "price": 58,
        "cost_price": 30
    },
    {
        "name": "ECG paper BPL 9108",
        "hsn": "48119099",
        "gst": 18,
        "price": 270,
        "cost_price": 130
    },
    {
        "name": "ECG Paper Defib 50x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 40,
        "cost_price": 0
    },
    {
        "name": "ECG Paper for Philips Defib",
        "hsn": "48119099",
        "gst": 18,
        "price": 275,
        "cost_price": 0
    },
    {
        "name": "ECG Paper Mac 1200",
        "hsn": "48119099",
        "gst": 18,
        "price": 375,
        "cost_price": 190
    },
    {
        "name": "ECG Paper Mac 400",
        "hsn": "48119099",
        "gst": 18,
        "price": 200,
        "cost_price": 100
    },
    {
        "name": "ECG Paper Mac 400 GE",
        "hsn": "48119099",
        "gst": 18,
        "price": 425,
        "cost_price": 350
    },
    {
        "name": "ECG Paper MAC 1200/1600",
        "hsn": "48119099",
        "gst": 18,
        "price": 1050,
        "cost_price": 675
    },
    {
        "name": "ECG Paper MagicR 105x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 84,
        "cost_price": 40
    },
    {
        "name": "ECG Paper Mindray",
        "hsn": "48119099",
        "gst": 18,
        "price": 340,
        "cost_price": 0
    },
    {
        "name": "ECG Paper Nihon kohden 210x140",
        "hsn": "48119099",
        "gst": 18,
        "price": 330,
        "cost_price": 0
    },
    {
        "name": "ECG Paper Nihon Kohden 50x100x200",
        "hsn": "48119099",
        "gst": 18,
        "price": 130,
        "cost_price": 0
    },
    {
        "name": "ECG Paper Philips PageWriter",
        "hsn": "48119099",
        "gst": 18,
        "price": 280,
        "cost_price": 130
    },
    {
        "name": "ECG Roll 6108T",
        "hsn": "48119099",
        "gst": 18,
        "price": 40,
        "cost_price": 0
    },
    {
        "name": "ECG Roll Bionet",
        "hsn": "48119099",
        "gst": 18,
        "price": 190,
        "cost_price": 100
    },
    {
        "name": "EEG Paste Ten20",
        "hsn": "90183990",
        "gst": 5,
        "price": 1745,
        "cost_price": 0
    },
    {
        "name": "Examination gloves nitrile",
        "hsn": "40151900",
        "gst": 18,
        "price": 250,
        "cost_price": 210
    },
    {
        "name": "Garbagae Cover Small Yellow",
        "hsn": "39232100",
        "gst": 18,
        "price": 38,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Black (Ex. Large)",
        "hsn": "39232100",
        "gst": 18,
        "price": 75,
        "cost_price": 46.5
    },
    {
        "name": "Garbage Cover Black (large)",
        "hsn": "39232100",
        "gst": 18,
        "price": 60,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Black (small)",
        "hsn": "39232100",
        "gst": 18,
        "price": 33,
        "cost_price": 21
    },
    {
        "name": "Garbage Cover Blue (Large)",
        "hsn": "39232100",
        "gst": 18,
        "price": 130,
        "cost_price": 92
    },
    {
        "name": "Garbage Cover Ex.Large Green",
        "hsn": "39232100",
        "gst": 18,
        "price": 71,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Ex.Large Red",
        "hsn": "39232100",
        "gst": 18,
        "price": 71,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Ex.Large Yellow",
        "hsn": "39232100",
        "gst": 18,
        "price": 71,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Red (Large)",
        "hsn": "39232100",
        "gst": 18,
        "price": 130,
        "cost_price": 92
    },
    {
        "name": "Garbage Cover Small Blue",
        "hsn": "39232100",
        "gst": 18,
        "price": 38,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Small Green",
        "hsn": "39232100",
        "gst": 18,
        "price": 38,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover Small Red",
        "hsn": "39232100",
        "gst": 18,
        "price": 38,
        "cost_price": 0
    },
    {
        "name": "Garbage Cover yellow (Large)",
        "hsn": "39232100",
        "gst": 18,
        "price": 130,
        "cost_price": 92
    },
    {
        "name": "Garbage Cover yellow (small)",
        "hsn": "39232100",
        "gst": 18,
        "price": 130,
        "cost_price": 92
    },
    {
        "name": "Glossy Paper 135gsm",
        "hsn": "48119099",
        "gst": 18,
        "price": 270,
        "cost_price": 185
    },

    {
        "name": "Glossy Paper KENT 180gsm",
        "hsn": "4810",
        "gst": 18,
        "price": 260,
        "cost_price": 0
    },

    {
        "name": "Maestros CTG Paper (112x100x150sheets)",
        "hsn": "48119099",
        "gst": 18,
        "price": 180,
        "cost_price": 0
    },
    {
        "name": "Mouth piece (Spirometer tubes)",
        "hsn": "90192010",
        "gst": 5,
        "price": 7,
        "cost_price": 0
    },
    {
        "name": "Nihon Kohden 210x140",
        "hsn": "48119099",
        "gst": 18,
        "price": 330,
        "cost_price": 130
    },
    {
        "name": "NST Paper BPL",
        "hsn": "48119099",
        "gst": 18,
        "price": 190,
        "cost_price": 0
    },
    {
        "name": "NST Paper Corrometrics",
        "hsn": "48119099",
        "gst": 18,
        "price": 400,
        "cost_price": 103
    },
    {
        "name": "NST Paper Huntleigh",
        "hsn": "48119099",
        "gst": 18,
        "price": 275,
        "cost_price": 0
    },
    {
        "name": "NST Paper Philips",
        "hsn": "48119099",
        "gst": 18,
        "price": 190,
        "cost_price": 0
    },
    {
        "name": "NuPrep Gel [LOT-1420, 2027-02-01]",
        "hsn": "30067000",
        "gst": 5,
        "price": 1240,
        "cost_price": 0
    },
    {
        "name": "PPT Thermal Roll 55x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 40,
        "cost_price": 0
    },
    {
        "name": "PPT Thermal Roll 57x20",
        "hsn": "48119099",
        "gst": 18,
        "price": 32,
        "cost_price": 0
    },
    {
        "name": "Spirosafe Spirometry [BNO-SLMJA024, DEC 2028]",
        "hsn": "90192010",
        "gst": 5,
        "price": 7,
        "cost_price": 0
    },
    {
        "name": "Thermal Roll 79x25",
        "hsn": "48119094",
        "gst": 18,
        "price": 60,
        "cost_price": 0
    },
    {
        "name": "TMT Paper A4",
        "hsn": "48119099",
        "gst": 18,
        "price": 650,
        "cost_price": 380
    },
    {
        "name": "TMT Paper A4 glossy",
        "hsn": "48025790",
        "gst": 18,
        "price": 1030,
        "cost_price": 0
    },
    {
        "name": "TMT Paper Case-12",
        "hsn": "48119099",
        "gst": 18,
        "price": 480,
        "cost_price": 260
    },
    {
        "name": "Ultrasound Gel 250ml",
        "hsn": "30067000",
        "gst": 5,
        "price": 120,
        "cost_price": 0
    },
    {
        "name": "Ultrasound gel 5kg",
        "hsn": "30067000",
        "gst": 5,
        "price": 350,
        "cost_price": 235
    },
    {
        "name": "Ultrasound Roll Durico Type-V",
        "hsn": "48119099",
        "gst": 18,
        "price": 700,
        "cost_price": 636
    },
    {
        "name": "Ultrasound Roll Sony Type-I",
        "hsn": "4811",
        "gst": 18,
        "price": 500,
        "cost_price": 436
    },
    {
        "name": "Ultrasound Roll Sony Type-V",
        "hsn": "4811",
        "gst": 18,
        "price": 950,
        "cost_price": 836
    },
    {
        "name": "Ultrasound Roll Sony-84s",
        "hsn": "39202090",
        "gst": 18,
        "price": 460,
        "cost_price": 0
    },
    {
        "name": "Wax Ribbon (110x300mm)",
        "hsn": "96121090",
        "gst": 18,
        "price": 260,
        "cost_price": 0
    },
    {
        "name": "Wax Ribbon 55mmx74 mtr [LOT-031068010]",
        "hsn": "96121090",
        "gst": 18,
        "price": 100,
        "cost_price": 65
    },
    {
        "name": "TMT Electrode Vimed",
        "hsn": "90189011",
        "gst": 5,
        "price": 4.5,
        "cost_price": 0
    },
    {
        "name": "ECG Electrode Vimed",
        "hsn": "90189011",
        "gst": 5,
        "price": 4.5,
        "cost_price": 0
    },
    {
        "name": "ECG Paper Mac 2000",
        "hsn": "48119099",
        "gst": 18,
        "price": 380,
        "cost_price": 0
    },
    {
        "name": "ECG Paper Mac 2000 GE",
        "hsn": "48119099",
        "gst": 18,
        "price": 800,
        "cost_price": 0
    },
    {
        "name": "Photo Glossy paper JMD 135gsm (100 sheets)",
        "hsn": "4811",
        "gst": 18,
        "price": 250,
        "cost_price": 0
    },
    {
        "name": "Ultrasound Gel 5kg",
        "hsn": "30067000",
        "gst": 5,
        "price": 360,
        "cost_price": 235
    },
    {
        "name": "ECG Paper MAC 1200",
        "hsn": "4811",
        "gst": 18,
        "price": 350,
        "cost_price": 190
    },
    {
        "name": "ECG Paper Philips Page writer(100 sheets)",
        "hsn": "4811",
        "gst": 18,
        "price": 250,
        "cost_price": 0
    },
    {
        "name": "PPT Roll 78x50",
        "hsn": "4823",
        "gst": 18,
        "price": 95,
        "cost_price": 0
    },
    {
        "name": "Glossy Paper 135gsm (4803)",
        "hsn": "4803",
        "gst": 18,
        "price": 250,
        "cost_price": 185
    },
    {
        "name": "PPT Thermal Roll 55x20mm",
        "hsn": "48119099",
        "gst": 18,
        "price": 36,
        "cost_price": 0
    },
    {
        "name": "ECG Paper 9108",
        "hsn": "4811",
        "gst": 18,
        "price": 275,
        "cost_price": 130
    },
    {
        "name": "ECG Roll 6208 view",
        "hsn": "4811",
        "gst": 18,
        "price": 63,
        "cost_price": 30
    },
    {
        "name": "ECG Paper MAC 400",
        "hsn": "4811",
        "gst": 18,
        "price": 185,
        "cost_price": 100
    }
];

// Compatibility layers for old code & other pages
const CATALOG = BUYERS_DATABASE;

window.CLIENTS_PRICES = BUYERS_DATABASE.map(buyer => ({
    clientName: buyer.name,
    items: Object.entries(buyer.custom_prices || {}).map(([name, price]) => {
        const p = PRODUCTS_DATABASE.find(prod => prod.name === name);
        return {
            itemName: name,
            price: price,
            hsn: p ? p.hsn : ""
        };
    })
})).filter(client => client.items.length > 0);
