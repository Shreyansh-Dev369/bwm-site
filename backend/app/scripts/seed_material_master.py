import asyncio
import uuid
from decimal import Decimal
from datetime import datetime, timezone
from sqlalchemy import select, func, delete
from app.core.database import AsyncSessionLocal, async_engine, Base
from app.models.material_master import (
    MaterialCategory,
    MaterialSubcategory,
    Material,
    MaterialVariant,
    MaterialAlias,
    MaterialAILabel,
    MaterialComposition,
    MaterialAttribute,
    MaterialComplianceRule,
    MaterialPricingRule,
    MaterialFormDefinition,
    MaterialVendorCapability,
)

STANDARD_CONDITION_SCHEMA = {
    "conditions": [
        {"code": "NEW", "label": "New / Sealed", "multiplier": 1.0},
        {"code": "USED_WORKING", "label": "Used - Working", "multiplier": 0.8},
        {"code": "USED_PARTIAL", "label": "Used - Partially Working", "multiplier": 0.6},
        {"code": "NON_WORKING", "label": "Non-working / Dead", "multiplier": 0.4},
        {"code": "DAMAGED", "label": "Physical Damage", "multiplier": 0.25},
        {"code": "SEVERELY_DAMAGED", "label": "Severely Damaged / Scrap", "multiplier": 0.15},
        {"code": "BURNT", "label": "Burnt / Fire Damage", "multiplier": 0.1},
        {"code": "WATER_DAMAGED", "label": "Water / Liquid Damaged", "multiplier": 0.15},
        {"code": "UNKNOWN", "label": "Unknown / Unverified Condition", "multiplier": 0.3}
    ]
}

CATEGORIES_DATA = [
    ("EW", "E-Waste & IT Electronics", "Computers, servers, laptops, components and enterprise IT infrastructure", "laptop", 1, True, True),
    ("CE", "Consumer Electronics", "Personal gadgets, smart devices and consumer electronics", "smartphone", 2, True, True),
    ("MOB", "Mobile & Portable Devices", "Smartphones, feature phones, tablets, smartwatches, power banks", "smartphone", 3, True, True),
    ("COMP", "Computers & Peripherals", "Desktop PCs, workstations, peripherals, monitors, input devices", "monitor", 4, True, True),
    ("TEL", "Telecom & Networking", "Routers, switches, modems, telecom equipment, PBX, networking gear", "wifi", 5, True, True),
    ("TV", "Television & Display Equipment", "LED, OLED, QLED, CRT televisions, gaming monitors, projectors", "tv", 6, True, True),
    ("AUD", "Audio & Video Equipment", "Home theatre, soundbars, amplifiers, cameras, audio mixing, CCTV", "speaker", 7, True, True),
    ("APPL", "Electrical Appliances", "Kitchen appliances, vacuum cleaners, water purifiers, household electrics", "microwave", 8, True, True),
    ("COOL", "Cooling & Refrigeration", "Air conditioners, refrigerators, deep freezers, chillers, compressors", "wind", 9, True, True),
    ("WASH", "Washing & Cleaning Appliances", "Washing machines, dryers, dishwashers, commercial cleaning equipment", "washing-machine", 10, True, True),
    ("ELEC", "Electrical Equipment", "Transformers, electric motors, switchgear, control panels, meters", "zap", 11, True, True),
    ("CBL", "Cables & Wires", "Copper cables, aluminium wires, power cables, ethernet, optical fibre", "cable", 12, True, True),
    ("PCB", "PCBs & Electronic Components", "Motherboard PCBs, ICs, microcontrollers, low/medium/high grade circuit boards", "cpu", 13, True, True),
    ("BAT", "Batteries", "Lead-acid, Li-ion, EV batteries, industrial battery banks, UPS batteries", "battery-charging", 14, True, True),
    ("SOL", "Solar & Renewable Equipment", "Solar panels, mono/poly panels, solar inverters, charge controllers", "sun", 15, True, True),
    ("FM", "Ferrous Metals", "Cast iron, mild steel, stainless steel, HMS1, HMS2, rebar, pipes", "anvil", 16, True, True),
    ("NFM", "Non-Ferrous Metals", "Copper, aluminium, brass, bronze, zinc, lead, nickel, tin", "sparkles", 17, True, True),
    ("CU", "Copper", "Bare bright copper, copper wire, copper pipe, copper busbar, scrap", "layers", 18, True, True),
    ("AL", "Aluminium", "Aluminium sheet, extrusions, wire, cans, radiator, alloy scrap", "box", 19, True, True),
    ("BR", "Brass & Bronze", "Brass fittings, taps, valves, bronze bearings, decorative brass scrap", "disc", 20, True, True),
    ("PM", "Precious / Valuable Metals", "Gold-bearing scrap, silver plating, platinum contacts, jewellery scrap", "gem", 21, False, True),
    ("PL", "Plastics & Polymers", "PET, HDPE, PVC, LDPE, PP, PS, ABS, PC, acrylic, plastic containers", "package", 22, True, True),
    ("PAP", "Paper & Cardboard", "Corrugated cardboard, office paper, kraft paper, books, newspapers", "file-text", 23, True, True),
    ("GLS", "Glass", "Clear glass, coloured bottles, flat glass, mirror, CRT/display glass", "glass", 24, True, True),
    ("TXT", "Textiles", "Cotton, synthetic fabrics, garment scrap, uniform waste, carpet", "scissors", 25, True, True),
    ("RUB", "Rubber & Tyres", "Car/truck tyres, natural/synthetic rubber sheets, conveyor belts", "disc", 26, True, True),
    ("WD", "Wood", "Solid wood, plywood, MDF, pallets, crates, wood sawdust", "tree-pine", 27, True, True),
    ("AUTO", "Automotive Scrap", "Vehicle bodies, engine blocks, alloy wheels, auto electronics, wiring", "car", 28, True, True),
    ("IND", "Industrial Scrap", "Factory machinery, CNC machines, pumps, industrial motors, tooling", "factory", 29, False, True),
    ("CON", "Construction & Demolition", "Rebar, structural steel, demolition cables, plumbing, tiles, concrete", "building", 30, False, True),
    ("PKG", "Packaging Materials", "Stretch wrap, plastic drums, metal containers, wooden crates, boxes", "package-check", 31, True, True),
    ("MIX", "Mixed / Unsorted Scrap", "Mixed e-waste, unsorted metals, mixed plastics, household scrap", "help-circle", 32, True, True),
    ("HAZ", "Hazardous / Regulated Materials", "Chemical drums, mercury lamps, hazardous batteries, asbestos, e-waste hazardous", "alert-triangle", 33, True, True)
]

FULL_TAXONOMY_TREE = {
    "EW": {
        "Laptops": [
            ("EW.COMP.LAPTOP_GAMING", "Dell / HP Business & Gaming Laptop", "Gaming Laptop", "unit", ["gaming laptop", "alienware", "rog strix", "legion laptop", "msi gaming", "dell laptop"], ["NVIDIA RTX 3060", "NVIDIA RTX 4080"]),
            ("EW.COMP.LAPTOP_ULTRABOOK", "Ultrabook & 2-in-1 Touch Laptop", "Ultrabook Touch", "unit", ["ultrabook", "2 in 1 laptop", "dell xps", "hp spectre", "lenovo yoga"], ["Touchscreen i7", "Slim i5"]),
            ("EW.LAPTOP.BUSINESS", "Business Laptop", "Business Laptop", "unit", ["business laptop", "corporate laptop", "thinkpad", "dell latitude", "hp elitebook"], ["Intel i5 8GB", "Intel i7 16GB", "AMD Ryzen 5"]),
            ("EW.LAPTOP.MACBOOK", "Apple MacBook (Air / Pro)", "Apple MacBook", "unit", ["macbook", "macbook air", "macbook pro", "apple laptop", "m1 macbook", "m2 macbook"], ["M1 Air 8GB", "M2 Pro 16GB", "Intel i7 MacBook"]),
            ("EW.LAPTOP.CHROMEBOOK", "Chromebook & Netbook", "Chromebook", "unit", ["chromebook", "netbook", "small laptop", "cloud laptop"], ["Basic 4GB", "Touchscreen 8GB"])
        ],
        "Desktops & Workstations": [
            ("EW.DESKTOP.TOWER", "Tower Desktop Computer", "Desktop Tower PC", "unit", ["desktop pc", "tower pc", "cabinet pc", "custom pc"], ["Intel i3 Basic", "Intel i5 Standard", "Intel i7 High End"]),
            ("EW.DESKTOP.MINI", "Mini PC & Thin Client", "Mini PC", "unit", ["mini pc", "thin client", "intel nuc", "hp mini desktop", "dell optiplex micro"], ["Celeron 4GB", "i5 8GB Mini"]),
            ("EW.DESKTOP.ALL_IN_ONE", "All-In-One Computer (AIO)", "All-in-One PC", "unit", ["all in one pc", "aio pc", "imac", "hp pavilion aio"], ["21.5 inch AIO", "27 inch iMac"]),
            ("EW.DESKTOP.WORKSTATION", "Graphic & CAD Workstation", "CAD Workstation", "unit", ["workstation", "cad pc", "precision workstation", "hp zbook workstation"], ["Xeon Quad Core", "Quadro Dual GPU"])
        ],
        "Enterprise Servers & Storage": [
            ("EW.SERVER.RACK", "Enterprise Rack Server", "Rackmount Server", "unit", ["rack server", "1u server", "2u server", "dell poweredge", "hp proliant"], ["1U Single CPU", "2U Dual Xeon", "4U Storage Server"]),
            ("EW.SERVER.BLADE", "Blade Server Chassis & Modules", "Blade Server Module", "unit", ["blade server", "blade chassis", "cisco ucs blade", "hp blade"], ["Dual Socket Blade", "Quad Socket Blade"]),
            ("EW.SERVER.SAN_NAS", "SAN / NAS Enterprise Storage Array", "SAN/NAS Storage Array", "unit", ["san storage", "nas array", "storage shelf", "emc storage", "netapp array"], ["12-Bay SAS Array", "24-Bay SAN Shelf"]),
            ("EW.SERVER.TAPE_DRIVE", "LTO Tape Drive & Library System", "LTO Tape Drive System", "unit", ["tape drive", "lto tape", "tape library", "quantum tape drive"], ["LTO-6 Drive", "LTO-8 Auto Loader"])
        ],
        "Banking & Kiosk Hardware": [
            ("EW.KIOSK.ATM", "ATM Machine Internal Modules", "ATM Module Hardware", "unit", ["atm machine", "cash dispenser", "atm card reader", "diebold module"], ["Cash Dispenser", "ATM Card Reader Module"]),
            ("EW.KIOSK.POS", "Point of Sale (POS) Terminal", "POS Terminal", "unit", ["pos terminal", "billing machine", "card swipe machine", "verifone pos"], ["Handheld Wireless POS", "Countertop POS Unit"])
        ],
        "Computer Components": [
            ("EW.COMP.MOTHERBOARD_PC", "Desktop PC Motherboard", "PC Motherboard", "unit", ["pc motherboard", "atx motherboard", "gaming motherboard"], ["Intel LGA Socket", "AMD AM4/AM5"]),
            ("EW.COMP.CPU_INTEL_AMD", "Desktop / Server Processor (CPU)", "CPU Processor", "unit", ["cpu", "processor", "intel core cpu", "amd ryzen", "xeon cpu"], ["Intel i5/i7", "AMD Ryzen", "Intel Xeon"]),
            ("EW.COMP.GPU_CARD", "Dedicated Graphics Card (GPU)", "Graphics Card (GPU)", "unit", ["gpu", "graphics card", "nvidia rtx", "amd radeon", "quadro card"], ["4GB GDDR5", "8GB GDDR6", "16GB High End"]),
            ("EW.COMP.STORAGE_HDD", "Hard Disk Drive (3.5 / 2.5 HDD)", "HDD Hard Drive", "unit", ["hdd", "hard disk", "sata hdd", "sas hard drive"], ["500GB Desktop HDD", "2TB Enterprise SAS"]),
            ("EW.COMP.STORAGE_SSD", "Solid State Drive (SATA / NVMe SSD)", "SSD Storage", "unit", ["ssd", "nvme ssd", "m.2 ssd", "sata ssd"], ["256GB SATA", "1TB NVMe M.2"]),
            ("EW.COMP.PSU_SMPS", "SMPS Power Supply Unit", "Power Supply (SMPS)", "unit", ["smps", "power supply", "atx psu", "server psu"], ["450W Standard SMPS", "750W Gold Modular"])
        ]
    },
    "CE": {
        "Gaming Consoles & Gear": [
            ("CE.GAMING.CONSOLE", "Home Video Game Console", "Gaming Console", "unit", ["playstation", "xbox", "ps4", "ps5", "xbox series x", "nintendo switch"], ["PlayStation 4/5", "Xbox Series X/S", "Nintendo Switch"]),
            ("CE.GAMING.HANDHELD", "Portable Handheld Console", "Handheld Console", "unit", ["handheld console", "game boy", "psp", "ps vita", "steam deck"], ["Steam Deck", "Nintendo 3DS / PSP"])
        ],
        "Smart Home & Wearables": [
            ("CE.SMART.HUB", "Smart Speaker & Home Hub", "Smart Speaker / Hub", "unit", ["alexa", "amazon echo", "google home", "apple homepod", "smart hub"], ["Echo Dot", "Google Nest Hub"]),
            ("CE.WEARABLE.FITNESS", "Smartwatch & Fitness Tracker", "Smartwatch / Band", "unit", ["smartwatch", "fitness tracker", "apple watch", "galaxy watch", "fitbit"], ["Fitness Band", "Cellular Smartwatch"])
        ],
        "Drones & Action Cameras": [
            ("CE.CAMERA.DRONE", "Quadcopter / Commercial Drone", "Camera Drone", "unit", ["drone", "quadcopter", "dji drone", "phantom drone", "mavic drone"], ["Consumer Drone", "Professional Pro Quadcopter"]),
            ("CE.CAMERA.ACTION", "Action Camera & VR Headset", "Action Cam / VR Headset", "unit", ["gopro", "action camera", "vr headset", "oculus quest", "meta quest"], ["GoPro Hero Action Cam", "VR Headset Kit"])
        ]
    },
    "MOB": {
        "Smartphones": [
            ("MOB.SMARTPHONE.ANDROID", "Android Smartphone", "Android Smartphone", "unit", ["android phone", "samsung phone", "redmi", "realme", "oneplus", "xiaomi"], ["Entry Level 4G", "Mid Range 5G", "Flagship 5G"]),
            ("MOB.SMARTPHONE.IPHONE", "Apple iPhone", "Apple iPhone", "unit", ["iphone", "apple phone", "iphone 12", "iphone 13", "iphone 14", "iphone 15"], ["Standard iPhone", "Pro / Pro Max iPhone"]),
            ("MOB.SMARTPHONE.FOLDABLE", "Foldable / Flip Smartphone", "Foldable Smartphone", "unit", ["foldable phone", "galaxy z fold", "galaxy z flip", "razr fold"], ["Flip Phone", "Dual Screen Foldable"])
        ],
        "Feature & Basic Phones": [
            ("MOB.FEATURE.BASIC", "Feature Button Phone", "Basic Keypad Phone", "unit", ["keypad phone", "basic phone", "nokia keypad", "samsung guru", "button phone"], ["Single SIM Keypad", "Dual SIM Basic"]),
            ("MOB.FEATURE.WALKIE", "Walkie-Talkie & Satellite Phone", "Walkie-Talkie Transceiver", "unit", ["walkie talkie", "two way radio", "satellite phone", "iridium phone"], ["Handheld UHF Walkie-Talkie", "Satellite Transceiver"])
        ],
        "Tablets & Mobile Power": [
            ("MOB.TABLET.PAD", "Tablet Computer (iPad / Android)", "Tablet PC", "unit", ["tablet", "ipad", "samsung tab", "lenovo tab", "surface go"], ["WiFi Only 8 inch", "Cellular 10+ inch"]),
            ("MOB.POWER.BANK", "Power Bank & Battery Pack", "Power Bank", "unit", ["power bank", "portable charger", "mi power bank", "anker battery"], ["10000mAh Power Bank", "20000mAh Fast Charge"]),
            ("MOB.CHARGER.ADAPTER", "Mobile Charger & Fast Charging Block", "Mobile Fast Charger", "unit", ["charger", "fast charger", "type c charger", "apple adapter", "usb brick"], ["18W Standard Adapter", "65W GaN Fast Charger"])
        ]
    },
    "COMP": {
        "Peripherals & Input Devices": [
            ("COMP.PERIPHERAL.KEYBOARD", "Mechanical & Membrane Keyboard", "Keyboard", "unit", ["keyboard", "mechanical keyboard", "usb keyboard", "wireless keyboard"], ["Membrane USB", "RGB Mechanical"]),
            ("COMP.PERIPHERAL.MOUSE", "Optical & Laser Mouse", "Computer Mouse", "unit", ["mouse", "optical mouse", "wireless mouse", "gaming mouse"], ["Basic Optical", "Wireless Ergonomic"]),
            ("COMP.PERIPHERAL.SCANNER", "Document & Barcode Scanner", "Document Scanner", "unit", ["scanner", "document scanner", "barcode scanner", "flatbed scanner"], ["Flatbed A4", "High Speed Document Feed"])
        ],
        "Printers & 3D Printers": [
            ("COMP.PRINTER.LASER", "LaserJet Printer & Multifunction MFD", "Laser Printer", "unit", ["laser printer", "laserjet", "hp laserjet", "canon printer", "mfd printer"], ["Monochrome Laser", "Colour Enterprise MFD"]),
            ("COMP.PRINTER.INKJET", "Inkjet & Ink Tank Printer", "Inkjet Printer", "unit", ["inkjet printer", "inktank printer", "epson printer"], ["Desktop Inkjet", "Photo Ink Tank Printer"]),
            ("COMP.PRINTER.3D", "FDM & Resin 3D Printer", "3D Printer", "unit", ["3d printer", "fdm printer", "ender 3", "resin 3d printer"], ["FDM Desktop 3D Printer", "UV Resin 3D Printer"])
        ]
    },
    "TEL": {
        "Networking Infrastructure": [
            ("TEL.NET.ROUTER_ENT", "Enterprise Edge Router", "Enterprise Router", "unit", ["cisco router", "juniper router", "enterprise router", "mikrotik router"], ["Branch Router", "Core Modular Router"]),
            ("TEL.NET.SWITCH_POE", "Managed PoE Network Switch", "PoE Network Switch", "unit", ["poe switch", "cisco catalyst", "managed switch", "24 port switch"], ["24-Port Gigabit PoE", "48-Port Enterprise PoE"]),
            ("TEL.NET.FIREWALL_UTM", "Next-Gen Firewall / UTM Appliance", "UTM Firewall", "unit", ["fortinet firewall", "sophos firewall", "palo alto", "network firewall"], ["Small Office UTM", "Enterprise Rack Firewall"]),
            ("TEL.NET.PBX_SYSTEM", "EPABX & IP-PBX Telecom System", "EPABX Telecom System", "unit", ["epabx", "pbx system", "intercom system", "matrix epabx"], ["Analog 16-Extension", "IP-PBX Server"])
        ]
    },
    "TV": {
        "Televisions & Displays": [
            ("TV.DISPLAY.LED_SMART", "Smart LED / LCD Television", "Smart LED TV", "unit", ["led tv", "smart tv", "samsung tv", "lg tv", "sony bravia"], ["32 inch LED", "43-55 inch 4K Smart TV", "65+ inch Ultra HD"]),
            ("TV.DISPLAY.OLED_QLED", "OLED / QLED Premium Television", "OLED / QLED TV", "unit", ["oled tv", "qled tv", "lg oled", "samsung qled"], ["55 inch OLED", "75 inch QLED 8K"]),
            ("TV.DISPLAY.CRT_TUBE", "CRT Tube Television (Old Cathode Ray)", "CRT Tube TV", "unit", ["crt tv", "heavy tv", "picture tube tv", "box tv"], ["14 inch CRT", "21 inch CRT", "29 inch Flat CRT"])
        ],
        "Monitors & Projectors": [
            ("TV.MONITOR.GAMING", "High-Refresh Gaming & Pro Monitor", "Gaming Monitor", "unit", ["gaming monitor", "144hz monitor", "curved monitor", "dell monitor"], ["24 inch 144Hz", "27-32 inch Curved 4K"]),
            ("TV.PROJECTOR.DLP", "Digital DLP / LCD Business Projector", "Digital Projector", "unit", ["projector", "benq projector", "epson projector", "dlp projector"], ["Portable HD Projector", "4K Auditorium Projector"])
        ]
    },
    "AUD": {
        "Audio Systems & Speakers": [
            ("AUD.SPEAKER.SOUNDBAR", "Home Soundbar & Subwoofer System", "Soundbar System", "unit", ["soundbar", "subwoofer", "jbl soundbar", "sony soundbar"], ["2.1 Soundbar", "5.1 Surround Soundbar"]),
            ("AUD.SPEAKER.PRO_PA", "Commercial PA & DJ Speaker Cabinet", "PA Speaker Cabinet", "unit", ["pa speaker", "dj speaker", "jbl pro", "stage speaker"], ["12 inch Powered PA", "15 inch DJ Subwoofer"])
        ],
        "Surveillance & Security": [
            ("AUD.CCTV.CAMERA", "Dome & Bullet CCTV Security Camera", "CCTV Camera", "unit", ["cctv", "security camera", "hikvision", "cp plus", "dome camera"], ["2MP Dome HD", "5MP Outdoor Bullet IP"]),
            ("AUD.CCTV.DVR_NVR", "DVR / NVR Video Recorder Unit", "CCTV DVR / NVR", "unit", ["dvr", "nvr", "cctv recorder", "hikvision dvr"], ["8-Channel HD DVR", "16-Channel IP NVR"])
        ]
    },
    "APPL": {
        "Kitchen Appliances": [
            ("APPL.KIT.MICROWAVE_OTG", "Microwave & Convection OTG Oven", "Microwave Oven", "unit", ["microwave", "otg oven", "lg microwave", "ifb microwave"], ["Solo Microwave", "28L Convection OTG"]),
            ("APPL.KIT.MIXER_GRINDER", "Mixer Grinder & Juicer Appliance", "Mixer Grinder", "unit", ["mixer grinder", "mixie", "juicer", "food processor", "preethi mixer"], ["500W 3-Jar Mixer", "750W Heavy Duty Juicer Mixer"]),
            ("APPL.KIT.RO_PURIFIER", "RO + UV Water Purifier Appliance", "RO Water Purifier", "unit", ["water purifier", "ro system", "kent ro", "aquaguard", "pureit"], ["7L Wall Mount RO", "Under-Sink Commercial RO"])
        ],
        "Household Electrics": [
            ("APPL.HOUSE.CEILING_FAN", "Ceiling Fan (BEE Star Rated / BLDC)", "Ceiling Fan", "unit", ["ceiling fan", "bldc fan", "crompton fan", "havells fan"], ["Standard 1200mm Fan", "BLDC Energy Saver Fan"]),
            ("APPL.HOUSE.VACUUM_CLEANER", "Vacuum Cleaner (Canister / Robot)", "Vacuum Cleaner", "unit", ["vacuum cleaner", "robot vacuum", "eureka forbes", "dyson vacuum"], ["Canister Vacuum", "Robot Vacuum Cleaner"])
        ]
    },
    "COOL": {
        "Refrigerators": [
            ("COOL.REF.SINGLE_DOOR", "Single Door Direct Cool Refrigerator", "Single Door Refrigerator", "unit", ["refrigerator", "fridge", "single door fridge", "190l fridge"], ["190L Direct Cool", "215L Star Rated"]),
            ("COOL.REF.DOUBLE_DOOR", "Double Door Frost Free Refrigerator", "Double Door Refrigerator", "unit", ["double door fridge", "frost free fridge", "samsung fridge", "lg double door"], ["260L Frost Free", "340L Inverter Refrigerator"]),
            ("COOL.REF.SIDE_BY_SIDE", "Side-by-Side / French Door Fridge", "Side-by-Side Refrigerator", "unit", ["side by side fridge", "french door fridge", "large fridge"], ["570L Side-by-Side", "650L French Door"])
        ],
        "Air Conditioners & Freezers": [
            ("COOL.AC.SPLIT_INVERTER", "Split Air Conditioner (Inverter / Fixed)", "Split Air Conditioner", "unit", ["split ac", "1.5 ton ac", "inverter ac", "daikin ac", "voltas ac"], ["1.0 Ton Split AC", "1.5 Ton Inverter AC", "2.0 Ton Heavy AC"]),
            ("COOL.AC.WINDOW_AC", "Window Unit Air Conditioner", "Window Air Conditioner", "unit", ["window ac", "1.5 ton window ac", "lloyd window ac"], ["1.0 Ton Window AC", "1.5 Ton Window AC"]),
            ("COOL.FREEZER.DEEP_CHILLER", "Commercial Deep Freezer & Ice Machine", "Commercial Deep Freezer", "unit", ["deep freezer", "chest freezer", "blue star freezer", "ice machine"], ["200L Single Lid Freezer", "500L Double Lid Deep Freezer"]),
            ("COOL.COMPRESSOR.SEALED", "Hermetic Refrigeration Compressor (R22/R134a/R600a)", "AC/Fridge Compressor", "unit", ["compressor", "ac compressor", "fridge compressor", "embraco compressor"], ["1/8 HP Fridge Compressor", "1.5 Ton Rotary AC Compressor"])
        ]
    },
    "WASH": {
        "Washing Machines & Dryers": [
            ("WASH.WM.SEMI_AUTOMATIC", "Semi-Automatic Twin Tub Washing Machine", "Semi-Automatic Washing Machine", "unit", ["semi automatic washing machine", "twin tub washer", "lg semi automatic"], ["6.5 kg Twin Tub", "8.5 kg Heavy Semi-Auto"]),
            ("WASH.WM.TOP_LOAD", "Fully Automatic Top Load Washing Machine", "Top Load Washing Machine", "unit", ["top load washing machine", "automatic washing machine", "whirlpool top load"], ["6.5 kg Top Load", "7.5 kg Smart Inverter Top Load"]),
            ("WASH.WM.FRONT_LOAD", "Fully Automatic Front Load Washing Machine", "Front Load Washing Machine", "unit", ["front load washing machine", "ifb front load", "bosch front load"], ["7.0 kg Front Load", "8.5 kg Steam Front Load"]),
            ("WASH.WM.DRYER_DISHWASHER", "Tumble Clothes Dryer & Automatic Dishwasher", "Dryer / Dishwasher", "unit", ["clothes dryer", "tumble dryer", "dishwasher", "bosch dishwasher"], ["7 kg Tumble Dryer", "14 Place Setting Dishwasher"])
        ]
    },
    "ELEC": {
        "Motors, Transformers & Heavy Power": [
            ("ELEC.MOTOR.SINGLE_PHASE", "Single Phase AC Motor (Copper Winding)", "Single Phase Motor", "kg", ["electric motor", "single phase motor", "1hp motor", "monoblock pump motor"], ["0.5 HP Pump Motor", "2.0 HP Heavy Single Phase"]),
            ("ELEC.MOTOR.THREE_PHASE", "3-Phase Industrial Induction Motor", "3-Phase Induction Motor", "kg", ["3 phase motor", "induction motor", "industrial motor", "abb motor", "siemens motor"], ["5 HP Induction Motor", "25 HP Heavy Industrial Motor"]),
            ("ELEC.TRANSFORMER.DISTRIBUTION", "Oil-Cooled Distribution Transformer", "Distribution Transformer", "kg", ["transformer", "100kva transformer", "oil transformer", "kirloskar transformer"], ["100 kVA Step Down", "500 kVA Power Transformer"]),
            ("ELEC.GENERATOR.DIESEL_DG", "Diesel Generator DG Set & Alternator", "Diesel Generator (DG Set)", "unit", ["generator", "dg set", "cummins generator", "kirloskar dg set", "alternator"], ["15 kVA Silent DG", "125 kVA Industrial DG Set"]),
            ("ELEC.SWITCHGEAR.CONTROL_PANEL", "Industrial VFD & PLC Control Panel", "Industrial Control Panel", "kg", ["control panel", "vfd panel", "plc panel", "switchgear panel"], ["VFD Starter Panel", "PLC Automation Cabinet"])
        ]
    },
    "CBL": {
        "Copper Cables & Wires": [
            ("CBL.CU.BERRY_BRIGHT", "Bare Bright Copper Wire (Berry Scrap)", "Bare Bright Copper Wire", "kg", ["berry copper", "candy copper", "shiny bare copper", "uninsulated copper wire"], ["Clean Shiny Wire", "Heavy Copper Strand"]),
            ("CBL.CU.HEAVY_BUSBAR", "Heavy Copper Busbar & Plate Conductor", "Copper Busbar Conductor", "kg", ["copper busbar", "copper plate bar", "grounding busbar", "switchgear copper strip"], ["Plain Busbar", "Tinned Copper Busbar"]),
            ("CBL.CU.INSULATED_POWER", "Insulated Copper Power Cable", "Insulated Copper Cable", "kg", ["copper cable", "armoured copper cable", "industrial power cable", "pvc copper cable"], ["Single Core Armoured", "Multi-Core Heavy Power"]),
            ("CBL.CU.FLEXIBLE_HOUSE", "Flexible House Wiring Wire (PVC Copper)", "Flexible House Wire", "kg", ["house wire", "finolex wire", "polycab wire", "1.5sqmm wire", "2.5sqmm wire"], ["1.0 to 2.5 sq mm Wire", "4.0 to 6.0 sq mm Heavy Wire"]),
            ("CBL.CU.DATA_CAT6", "Ethernet & Data Communication Cable (Cat5e/Cat6/Cat7)", "Ethernet Cable (Cat6)", "kg", ["cat6 cable", "ethernet cable", "lan wire", "cat5 cable", "network cable"], ["Unshielded UTP Cat6", "Shielded STP Cat7"]),
            ("CBL.CU.COAXIAL_TV", "Coaxial TV & Antenna Cable", "Coaxial TV Cable", "kg", ["coaxial cable", "dish tv wire", "rg6 cable", "antenna cable"], ["RG6 Coaxial", "RG11 Heavy Coaxial"]),
            ("CBL.CU.SUBMERSIBLE", "Flat Submersible Winding Pump Cable", "Submersible Flat Cable", "kg", ["submersible cable", "3 core flat cable", "pump motor cable"], ["3 Core Flat 2.5mm", "3 Core Flat 4.0mm"]),
            ("CBL.CU.WINDING_WIRE", "Enamelled Copper Winding Wire", "Enamelled Copper Winding Wire", "kg", ["copper winding wire", "enamelled wire", "super enamelled copper", "magnet wire"], ["Fine Gauge Motor Wire", "Heavy Transformer Winding Wire"])
        ],
        "Aluminium Cables": [
            ("CBL.AL.ACSR_CONDUCTOR", "Bare ACSR Aluminium Overhead Conductor", "ACSR Aluminium Wire", "kg", ["acsr conductor", "overhead power wire", "dog conductor", "panther conductor"], ["Dog Conductor ACSR", "Panther Heavy Conductor"]),
            ("CBL.AL.INSULATED_POWER", "Insulated Aluminium Power Cable", "Insulated Aluminium Cable", "kg", ["aluminium cable", "armoured aluminium cable", "3.5 core aluminium cable", "xlpe aluminium cable"], ["3.5 Core Armoured", "4 Core 185sqmm Heavy Aluminium"]),
            ("CBL.AL.SERVICE_WIRE", "Aluminium Service Drop Wire", "Aluminium Service Drop Wire", "kg", ["service wire", "twin flat aluminium wire", "service drop cable"], ["Twin Flat 6mm", "Service Cable 10mm"])
        ],
        "Special Cables & Wiring Harnesses": [
            ("CBL.SPEC.AUTO_HARNESS", "Automotive Wiring Harness Assembly", "Car Wiring Harness", "kg", ["wiring harness", "car wiring", "auto harness", "bike wiring loom"], ["Car Engine Harness", "Dashboard Main Wiring Loom"]),
            ("CBL.SPEC.FIBER_OPTIC", "Fiber Optic Armoured Communication Cable", "Fiber Optic Cable", "kg", ["fiber optic cable", "optical fiber", "armoured fiber cable", "oft cable"], ["12 Core Armoured Fiber", "96 Core Backbone Fiber"])
        ]
    },
    "PCB": {
        "Circuit Board Grades": [
            ("PCB.GRADE.HIGH_SERVER", "High-Grade Server & Telecom Motherboard PCB", "High-Grade Server PCB", "kg", ["high grade pcb", "server motherboard pcb", "telecom board pcb", "gold finger board"], ["Server Motherboard", "Telecom Line Card"]),
            ("PCB.GRADE.MEDIUM_LAPTOP", "Medium-Grade Laptop & PC Motherboard PCB", "Medium-Grade PC/Laptop PCB", "kg", ["medium grade pcb", "pc motherboard", "laptop board", "ram pcb"], ["Desktop PC Motherboard", "Laptop Mainboard"]),
            ("PCB.GRADE.LOW_APPLIANCE", "Low-Grade Appliance & TV Power PCB (Brown Board)", "Low-Grade Appliance PCB", "kg", ["low grade pcb", "brown board pcb", "tv board", "power supply board"], ["Single Layer Brown PCB", "TV Driver Board"])
        ],
        "Electronic ICs & Components": [
            ("PCB.COMPONENT.IC_CHIPS", "Integrated Circuit (IC) Chips & Processors", "IC Chip Components", "kg", ["ic chip", "microcontroller", "processor chip", "gold pin ic"], ["DIP IC Chips", "QFP Surface Mount ICs"])
        ]
    },
    "BAT": {
        "Lead-Acid Batteries": [
            ("BAT.LEAD.AUTOMOTIVE", "Car & Light Vehicle Lead-Acid Battery", "Car Battery (Lead-Acid)", "kg", ["car battery", "auto battery", "exide car battery", "amaron car battery", "12v battery"], ["35Ah - 45Ah Small Car", "65Ah - 80Ah Heavy SUV"]),
            ("BAT.LEAD.TRUCK_BUS", "Heavy Commercial Vehicle Battery (Truck/Bus)", "Truck/Bus Battery", "kg", ["truck battery", "bus battery", "heavy commercial battery", "100ah battery", "150ah battery"], ["100Ah Heavy Duty", "180Ah - 200Ah Commercial"]),
            ("BAT.LEAD.TUBULAR_INVERTER", "Tubular Deep-Cycle Inverter Battery", "Inverter Battery (Tubular)", "kg", ["inverter battery", "tubular battery", "tall tubular battery", "150ah inverter battery", "200ah tubular"], ["150Ah Tall Tubular", "200Ah Heavy Tubular"]),
            ("BAT.LEAD.VRLA_UPS", "VRLA / SMF Sealed Maintenance-Free UPS Battery", "VRLA / SMF UPS Battery", "kg", ["smf battery", "vrla battery", "ups battery", "7ah battery", "12v 7ah", "42ah battery"], ["12V 7Ah Small UPS", "12V 42Ah/65Ah Enterprise UPS"]),
            ("BAT.LEAD.MOTORCYCLE", "Two-Wheeler Bike Lead Battery", "Bike Battery", "kg", ["bike battery", "motorcycle battery", "scooter battery", "2.5ah battery", "5ah battery"], ["2.5Ah - 5Ah Motorcycle", "7Ah Scooter Battery"])
        ],
        "Lithium & EV Batteries": [
            ("BAT.LIFEPO4.PACK", "Lithium Iron Phosphate (LiFePO4) Battery Pack", "LiFePO4 Solar/EV Pack", "kg", ["lifepo4 battery", "lithium iron phosphate", "solar lithium battery", "energy storage pack"], ["12V 100Ah LiFePO4", "48V 100Ah Storage Wall"]),
            ("BAT.EV.CAR_PACK", "Electric Car (EV) High Voltage Battery Pack", "EV Car High Voltage Battery", "kg", ["ev battery", "electric car battery", "tata nexon ev battery", "tesla battery pack"], ["30kWh Air Cooled Pack", "40kWh Liquid Cooled Pack"]),
            ("BAT.EV.TWO_WHEELER", "Electric Scooter / E-Bike Battery Pack", "E-Scooter / E-Bike Battery", "kg", ["e-bike battery", "electric scooter battery", "ola battery", "ather battery", "48v lithium pack"], ["48V 24Ah Portable Pack", "60V 30Ah Fixed Pack"]),
            ("BAT.LITHIUM.CYLINDRICAL", "18650 / 21700 Lithium Cylindrical Cells", "18650 Lithium Cells", "kg", ["18650 cell", "21700 cell", "lithium ion cell", "laptop battery cell"], ["2000mAh 18650 Cell", "4800mAh 21700 High Capacity"])
        ]
    },
    "SOL": {
        "Solar Panels & Renewable Gear": [
            ("SOL.PANEL.MONO_PERC", "Monocrystalline PERC Solar Module", "Monocrystalline Solar Panel", "unit", ["mono solar panel", "mono perc panel", "500w solar panel", "waaree solar"], ["330W Mono Panel", "540W Bifacial Mono PERC"]),
            ("SOL.PANEL.POLY_STANDARD", "Polycrystalline Standard Solar Module", "Polycrystalline Solar Panel", "unit", ["poly solar panel", "polycrystalline panel", "300w solar panel"], ["250W Poly Panel", "320W Poly Module"]),
            ("SOL.INVERTER.GRID_TIE", "Solar Grid-Tie / Hybrid Inverter", "Solar Inverter", "unit", ["solar inverter", "grid tie inverter", "mppt inverter", "growatt inverter"], ["3kW Single Phase", "10kW 3-Phase Grid-Tie"])
        ]
    },
    "FM": {
        "Structural Steel & Melting Scrap": [
            ("FM.STEEL.HMS1", "Heavy Melting Steel Scrap (HMS 1 - >6mm thickness)", "HMS 1 Heavy Steel Scrap", "kg", ["hms1", "heavy melting scrap", "hms 1", "thick steel plate scrap", "structural steel scrap"], ["Clean Cut HMS 1", "Uncut Structural Steel Beam"]),
            ("FM.STEEL.HMS2", "Light Melting Steel Scrap (HMS 2 - <6mm thickness)", "HMS 2 Light Steel Scrap", "kg", ["hms2", "hms 2", "sheet metal scrap", "light iron scrap", "thin steel scrap"], ["Pressed Steel Bundles", "Loose Sheet Metal Scrap"]),
            ("FM.STEEL.REBAR_TMT", "TMT Construction Steel Rebar Scrap", "TMT Rebar Steel Scrap", "kg", ["tmt bar scrap", "rebar scrap", "construction steel rod", "saria scrap"], ["Straight Cut Rebar", "Bent Demolition Rebar"]),
            ("FM.IRON.CAST_HEAVY", "Heavy Cast Iron Machinery Scrap", "Cast Iron Machine Scrap", "kg", ["cast iron scrap", "ci scrap", "heavy cast iron", "machine bed iron", "cast iron pipe"], ["Machine Beds & Frames", "Cast Iron Pipe Fittings"])
        ],
        "Stainless Steel Grades": [
            ("FM.SS.GRADE_304", "Stainless Steel Scrap Grade 304 (18/8 Chrome-Nickel)", "Stainless Steel 304", "kg", ["ss 304", "stainless 304", "304 ss scrap", "kitchen ss scrap", "utensil grade ss"], ["Clean SS 304 Sheet/Pipe", "304 Stainless Utensils"]),
            ("FM.SS.GRADE_316", "Stainless Steel Scrap Grade 316 (Marine/Chemical)", "Stainless Steel 316", "kg", ["ss 316", "stainless 316", "316 ss scrap", "marine stainless", "chemical grade ss"], ["Clean SS 316 Pipe/Flange", "316 Chemical Tank Scrap"])
        ]
    },
    "NFM": {
        "Zinc, Lead, Nickel & Alloys": [
            ("NFM.ZINC.DIE_CAST", "Zinc Die-Cast & Galvanizing Dross Scrap", "Zinc Die-Cast Scrap", "kg", ["zinc scrap", "die cast zinc", "galvanizing dross", "zinc alloy"], ["Clean Die-Cast Parts", "Galvanizing Dross"]),
            ("NFM.LEAD.PURE_SHEET", "Pure Chemical Lead Sheet & Pipe Scrap", "Lead Sheet & Pipe Scrap", "kg", ["lead scrap", "lead pipe", "lead sheet", "chemical lead"], ["Soft Lead Sheet", "Lead Cable Sheathing"])
        ]
    },
    "CU": {
        "Pure & Alloyed Copper Scrap": [
            ("CU.SCRAP.HEAVY_PIPE", "Heavy Copper Tubing & Plumbing Pipe Scrap", "Heavy Copper Pipe", "kg", ["copper pipe", "copper tubing", "ac copper pipe", "plumbing copper"], ["Clean Heavy Copper Tube", "Soldered Copper Pipe"]),
            ("CU.SCRAP.WINDING_MOTORS", "Copper Motor Winding Scrap (Stripped)", "Stripped Copper Motor Winding", "kg", ["motor winding copper", "stripped copper wire", "stator copper scrap"], ["Clean Stripped Motor Copper", "Varnished Motor Winding Wire"]),
            ("CU.SCRAP.TRANSFORMER_STRIP", "Heavy Copper Transformer Strip & Foil", "Copper Transformer Strip", "kg", ["transformer copper", "copper strip", "copper foil winding"], ["Bare Copper Strip", "Paper Insulated Transformer Copper"])
        ]
    },
    "AL": {
        "Aluminium Scrap Grades": [
            ("AL.SCRAP.EXTRUSION_6063", "Aluminium Architectural Extrusion Sections (6063 Grade)", "Aluminium Extrusion 6063", "kg", ["aluminium section", "window section", "6063 aluminium", "architectural aluminium"], ["Clean Anodized 6063", "Painted / Powder Coated Extrusion"]),
            ("AL.SCRAP.UBC_CANS", "Used Aluminium Beverage Cans (UBC Scrap)", "Aluminium Beverage Cans (UBC)", "kg", ["ubc", "aluminium cans", "drink cans", "beer can scrap", "pressed can bales"], ["Loose UBC Cans", "Pressed Baled UBC"]),
            ("AL.SCRAP.CAST_ENGINE", "Cast Aluminium Automobile Engine & Gearbox Scrap", "Cast Aluminium Engine Scrap", "kg", ["cast aluminium", "engine aluminium", "aluminium motor housing", "auto cast alu"], ["Clean Cast Engine Block", "Oily/Attachment Cast Aluminium"]),
            ("AL.SCRAP.ALLOY_WHEELS", "Aluminium Alloy Automobile Wheel Rims", "Aluminium Alloy Wheels", "kg", ["alloy wheel scrap", "car alloy rim", "aluminium rim"], ["Clean Painted Alloy Wheel", "Chrome Plated Alloy Wheel"])
        ]
    },
    "BR": {
        "Brass & Bronze Scrap": [
            ("BR.HONEY.FITTINGS", "Honey Brass Sanitary & Plumbing Fittings Scrap", "Honey Brass Fittings", "kg", ["brass fittings", "brass taps", "brass valves", "honey brass", "brass scrap"], ["Clean Chromium Plated Brass", "Raw Yellow Honey Brass"]),
            ("BR.BRONZE.BEARING", "Phosphor Bronze Bearing & Bushing Scrap", "Phosphor Bronze Bearing", "kg", ["bronze bush", "phosphor bronze", "bronze bearing", "gunmetal scrap"], ["Clean Machined Bushing", "Oily Gunmetal Scrap"])
        ]
    },
    "PM": {
        "Precious Metals Scrap": [
            ("PM.GOLD.FINGER_PINS", "Gold Plated PCB Finger & Connector Pin Scrap", "Gold Finger Connector Pins", "kg", ["gold pins", "gold finger pcb", "gold plated headers", "electronic gold scrap"], ["High Grade Gold Fingers", "Gold Plated Pins"]),
            ("PM.SILVER.CONTACTS", "Silver Electrical Relay & Switch Contact Scrap", "Silver Relay Contacts", "kg", ["silver contacts", "silver points", "silver relay scrap", "electrical silver"], ["Pure Silver Contacts", "Bimetal Silver-Copper Contacts"])
        ]
    },
    "PL": {
        "Recyclable Plastics": [
            ("PL.PET.BOTTLE_BALES", "PET Plastic Bottle Scrap & Bales", "PET Bottle Scrap", "kg", ["pet bottle", "pet plastic", "water bottle scrap", "pet bales"], ["Clear PET Bottles", "Green/Colour PET Bottles"]),
            ("PL.HDPE.BLOW_DRUMS", "HDPE Rigid Blow Moulded Drum & Container Scrap", "HDPE Drums & Crates", "kg", ["hdpe drum", "hdpe crate", "hdpe pipe scrap", "milk container plastic"], ["HDPE Blue Chemical Drums", "HDPE Milk/Rigid Bottles"]),
            ("PL.PVC.RIGID_PIPE", "PVC Rigid Conduit & Drainage Pipe Scrap", "PVC Rigid Pipe Scrap", "kg", ["pvc pipe", "pvc conduit", "pvc plumbing pipe", "rigid pvc"], ["Grey PVC Drainage Pipe", "White PVC Electrical Conduit"]),
            ("PL.PP.RIGID_CONTAINERS", "Polypropylene (PP) Buckets & Furniture Scrap", "PP Rigid Plastics", "kg", ["pp plastic", "polypropylene", "plastic bucket", "plastic chair scrap"], ["PP Bucket & Furniture Scrap", "PP Industrial Injection Moulding"]),
            ("PL.ABS.ELECTRONIC_HOUSING", "ABS / PC Electronic Appliance Casing Scrap", "ABS Appliance Housing Plastic", "kg", ["abs plastic", "appliance casing", "monitor plastic housing", "printer body plastic"], ["Clean Flame Retardant ABS", "Mixed Electronic Plastic Casing"])
        ]
    },
    "PAP": {
        "Paper & Cardboard Scrap": [
            ("PAP.OCC.CORRUGATED", "Old Corrugated Containers (OCC / Cardboard Box Scrap)", "Corrugated Cardboard (OCC)", "kg", ["occ", "cardboard box", "corrugated box", "packing carton", "raddi box"], ["Clean Double Wall OCC", "Mixed Retail Packing Boxes"]),
            ("PAP.OFFICE.WHITE", "Sorted White Office Paper & Notebook Scrap", "White Office Paper", "kg", ["office paper", "white paper", "notebook paper", "xerox paper", "computer printout paper"], ["Clean Sorted White Paper", "Shredded Confidential Documents"]),
            ("PAP.NEWSPAPER.RADDI", "Old Newspaper (ONP / Indian Raddi Paper)", "Old Newspaper (Raddi)", "kg", ["newspaper", "onp", "raddi", "raddi paper", "old newspaper"], ["Clean Newspaper Bundles", "Mixed Paper Raddi"])
        ]
    },
    "GLS": {
        "Glass Scrap": [
            ("GLS.BOTTLE.CONTAINER", "Clear & Coloured Beverage Glass Bottle Scrap", "Beverage Glass Bottles", "kg", ["glass bottle", "beer bottle", "sauce bottle", "glass jar"], ["Clear Flint Glass Bottles", "Amber / Green Glass Bottles"]),
            ("GLS.FLAT.TEMPERED", "Architectural Flat Float & Tempered Window Glass", "Flat Float Glass", "kg", ["window glass", "float glass", "toughened glass", "tempered glass"], ["Clear Window Glass", "Tinted / Laminated Glass"])
        ]
    },
    "TXT": {
        "Textile Scrap": [
            ("TXT.COTTON.GARMENT", "Post-Consumer Cotton Garment & Mill Waste (Chindi)", "Cotton Garment Scrap (Chindi)", "kg", ["cotton waste", "garment scrap", "chindi", "cotton chindi"], ["Clean White Cotton Waste", "Coloured Garment Cutting Scrap"])
        ]
    },
    "RUB": {
        "Rubber & Tyres": [
            ("RUB.TYRE.AUTOMOTIVE", "Passenger Car & Commercial Truck Tyre Scrap", "Automotive Tyre Scrap", "unit", ["car tyre", "truck tyre", "scrap tyre", "bus tyre"], ["Passenger Car Tyre", "Heavy Commercial Truck Tyre"]),
            ("RUB.CONVEYOR.BELT", "Industrial Rubber Conveyor Belt Scrap", "Industrial Conveyor Belt Rubber", "kg", ["conveyor belt", "rubber hose", "rubber sheet"], ["Nylon Reinforced Conveyor Belt", "Steel Cord Heavy Rubber Belt"])
        ]
    },
    "WD": {
        "Wood Scrap": [
            ("WD.PALLET.TIMBER", "Euro & Two-Way Heavy Timber Cargo Pallet", "Timber Cargo Pallet", "unit", ["wooden pallet", "timber pallet", "packing pallet", "wood crate"], ["Standard Euro 1200x800", "Four-Way Heavy Wooden Pallet"])
        ]
    },
    "AUTO": {
        "Automotive Assemblies & Parts": [
            ("AUTO.ASSEMBLY.ELV_SHELL", "Complete Vehicle Body Shell (End of Life Vehicle)", "End-of-Life Vehicle Shell", "unit", ["car body", "scrap car", "elv shell", "junk car body"], ["Stripped Car Body Shell", "Complete Unstripped Junk Car"]),
            ("AUTO.ASSEMBLY.CATALYTIC", "Automotive Catalytic Converter Scrap", "Catalytic Converter Scrap", "unit", ["catalytic converter", "cat converter", "silencer canister"], ["Ceramic Honeycomb Cat", "Metallic Substrate Cat"]),
            ("AUTO.ASSEMBLY.GEARBOX", "Manual / Automatic Automobile Transmission Gearbox", "Auto Gearbox Assembly", "unit", ["gearbox", "transmission assembly", "car gearbox"], ["Manual 5-Speed Gearbox", "Automatic Transmission Unit"])
        ]
    },
    "IND": {
        "Industrial Machinery": [
            ("IND.MACH.CNC_LATHE", "Industrial Lathe & CNC Machining Center Scrap", "CNC Lathe Machine Scrap", "kg", ["cnc machine", "lathe machine", "milling machine", "turning center"], ["Manual Lathe Machine", "CNC Machining Center"]),
            ("IND.MACH.HYDRAULIC_PRESS", "Heavy Hydraulic Stamping Press Machinery", "Hydraulic Press Scrap", "kg", ["hydraulic press", "stamping press", "metal press"], ["50-Ton Hydraulic Press", "200-Ton Heavy Stamping Press"])
        ]
    },
    "CON": {
        "Demolition Scrap": [
            ("CON.DEMO.REBAR_STEEL", "Demolition Steel Rebar & Structural Beams", "Demolition Rebar Steel", "kg", ["demolition steel", "rebar demolition", "building steel scrap"], ["Straight Cut Rebar", "Concrete Contaminated Bent Rebar"]),
            ("CON.DEMO.ALU_CURTAIN", "Architectural Aluminium Curtain Wall Sections", "Aluminium Curtain Wall", "kg", ["curtain wall", "structural glazing alu", "facade aluminium"], ["Clean Glazing Frame", "Glass Attached Curtain Wall"])
        ]
    },
    "PKG": {
        "Packaging Assets": [
            ("PKG.DRUM.STEEL_200L", "200 Litre Steel Chemical Packaging Drum", "200L Steel Drum", "unit", ["steel drum", "200l drum", "metal barrel", "oil drum"], ["Clean Open Top Steel Drum", "Closed Head Tight-Head Steel Drum"]),
            ("PKG.CONTAINER.IBC_TOTE", "1000 Litre Intermediate Bulk Container (IBC Tote)", "1000L IBC Tote Container", "unit", ["ibc tote", "1000l ibc", "water tote", "chemical ibc"], ["Clean HDPE IBC Tote", "Chemical Residue IBC Tote"])
        ]
    },
    "MIX": {
        "Mixed & Unsorted Scrap": [
            ("MIX.SCRAP.SHREDDED_EWASTE", "Shredded Mixed E-Waste Fraction", "Shredded Mixed E-Waste", "kg", ["shredded ewaste", "mixed e-waste fraction", "electronic scrap mix"], ["Coarse Shredded E-Waste", "Fine Electronic Fluff"]),
            ("MIX.SCRAP.UNKNOWN_QC", "Unclassified Material - Requires Human QC Inspection", "Unclassified Material (QC)", "kg", ["unknown scrap", "unidentified waste", "needs human review", "mixed scrap"], ["General Unsorted Scrap", "Complex Multi-Material Waste"])
        ]
    },
    "HAZ": {
        "Regulated Hazardous Waste": [
            ("HAZ.WASTE.FLUORESCENT_LAMP", "Fluorescent Tube Light & CFL Mercury Waste", "Fluorescent Lamp Waste", "unit", ["tubelight", "cfl", "fluorescent lamp", "mercury bulb"], ["Clean Intact Tubes", "Crushed Lamp Glass Waste"]),
            ("HAZ.WASTE.SOLVENT_DRUM", "Contaminated Solvent & Chemical Drum Waste", "Contaminated Chemical Drum", "unit", ["chemical drum hazard", "toxic drum", "solvent barrel"], ["Emptied Triple Rinsed Drum", "Unwashed Hazard Residue Drum"])
        ]
    }
}


async def expand_and_seed_material_master():
    print("[BWM Seed Engine] Executing exhaustive taxonomy expansion across 33 categories...")

    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Clear existing Material Master data for clean idempotent seed
        print("[BWM Seed Engine] Clearing previous Material Master records...")
        await session.execute(delete(MaterialAlias))
        await session.execute(delete(MaterialAILabel))
        await session.execute(delete(MaterialComposition))
        await session.execute(delete(MaterialAttribute))
        await session.execute(delete(MaterialComplianceRule))
        await session.execute(delete(MaterialPricingRule))
        await session.execute(delete(MaterialFormDefinition))
        await session.execute(delete(MaterialVendorCapability))
        await session.execute(delete(MaterialVariant))
        await session.execute(delete(Material))
        await session.execute(delete(MaterialSubcategory))
        await session.execute(delete(MaterialCategory))
        await session.commit()

        cat_id_map = {}

        # 1. Seed Categories
        for code, name, desc, icon, order, b2c, b2b in CATEGORIES_DATA:
            cat = MaterialCategory(
                code=code,
                name=name,
                description=desc,
                icon=icon,
                display_order=order,
                b2c_enabled=b2c,
                b2b_enabled=b2b,
                is_active=True
            )
            session.add(cat)
            await session.flush()
            cat_id_map[code] = cat.id

        print(f"[BWM Seed Engine] Seeded {len(cat_id_map)} Categories.")

        subcat_count = 0
        mat_count = 0
        var_count = 0
        alias_count = 0
        ai_count = 0

        # 2. Seed Subcategories, Materials, Variants & Aliases
        for cat_code, subcats_dict in FULL_TAXONOMY_TREE.items():
            cat_id = cat_id_map.get(cat_code)
            if not cat_id:
                continue

            sub_order = 1
            for sub_name, materials_list in subcats_dict.items():
                sub_code = f"{cat_code}_{sub_name.upper().replace(' ', '_').replace('&', 'AND')[:25]}"
                subcat = MaterialSubcategory(
                    category_id=cat_id,
                    code=sub_code,
                    name=sub_name,
                    description=f"{sub_name} within category {cat_code}",
                    display_order=sub_order,
                    is_active=True
                )
                session.add(subcat)
                await session.flush()
                subcat_count += 1
                sub_order += 1

                for mat_tuple in materials_list:
                    mat_code, name, display_name, unit, aliases, variants = mat_tuple
                    hazard_class = "HAZARDOUS" if cat_code in ("HAZ", "BAT") else None
                    human_review = cat_code in ("HAZ", "MIX", "PM")

                    mat = Material(
                        material_code=mat_code,
                        category_id=cat_id,
                        subcategory_id=subcat.id,
                        name=name,
                        display_name=display_name,
                        description=f"Canonical BWM taxonomy material for {display_name} ({mat_code})",
                        unit=unit,
                        condition_schema=STANDARD_CONDITION_SCHEMA,
                        hazard_class=hazard_class,
                        b2c_enabled=cat_code not in ("PM", "CON", "IND"),
                        b2b_enabled=True,
                        ai_enabled=True,
                        human_review_required=human_review,
                        is_active=True
                    )
                    session.add(mat)
                    await session.flush()
                    mat_count += 1

                    # Add Variants
                    for v_idx, v_name in enumerate(variants):
                        var_code = f"{mat_code}_V{v_idx + 1}"
                        variant = MaterialVariant(
                            material_id=mat.id,
                            variant_code=var_code,
                            variant_name=v_name,
                            description=f"{v_name} grade/variant of {display_name}",
                            base_rate=Decimal("150.00") if unit == "kg" else Decimal("350.00"),
                            is_active=True
                        )
                        session.add(variant)
                        var_count += 1

                    # Add Aliases & AI Labels
                    for a_idx, alias_text in enumerate(aliases):
                        is_primary = a_idx == 0
                        alias = MaterialAlias(
                            material_id=mat.id,
                            alias=alias_text.lower(),
                            alias_type="CUSTOMER" if a_idx < 3 else "AI",
                            language="en",
                            is_primary=is_primary
                        )
                        session.add(alias)
                        alias_count += 1

                        ai_label = MaterialAILabel(
                            material_id=mat.id,
                            label=alias_text.lower(),
                            model_version="bwm-vision-v1",
                            confidence_weight=1.0 if is_primary else 0.85
                        )
                        session.add(ai_label)
                        ai_count += 1

        await session.commit()
        print(f"[BWM Seed Engine] Comprehensive taxonomy seed successfully completed!")
        print(f"[BWM Seed Engine] Categories: {len(cat_id_map)}")
        print(f"[BWM Seed Engine] Subcategories: {subcat_count}")
        print(f"[BWM Seed Engine] Canonical Materials: {mat_count}")
        print(f"[BWM Seed Engine] Material Variants & Grades: {var_count}")
        print(f"[BWM Seed Engine] Aliases & Synonyms: {alias_count}")
        print(f"[BWM Seed Engine] AI Vision Labels: {ai_count}")


if __name__ == "__main__":
    asyncio.run(expand_and_seed_material_master())
