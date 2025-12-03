export interface ServiceCategory {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export const SERVICE_CATEGORIES = {
  'Concrete': [
    { id: 'concrete-driveways', name: 'Concrete Driveways', category: 'Concrete' },
    { id: 'concrete-walkways', name: 'Concrete Walkways', category: 'Concrete' },
    { id: 'concrete-patio', name: 'Concrete Patio', category: 'Concrete' },
    { id: 'concrete-foundation', name: 'Concrete Foundation', category: 'Concrete' },
    { id: 'concrete-repair', name: 'Concrete Repair', category: 'Concrete' },
    { id: 'concrete-stamping', name: 'Decorative Concrete Stamping', category: 'Concrete' },
    { id: 'concrete-sealing', name: 'Concrete Sealing', category: 'Concrete' },
    { id: 'brick-work', name: 'Brick Work', category: 'Concrete' },
    { id: 'stone-work', name: 'Stone Work', category: 'Concrete' },
    { id: 'stucco', name: 'Stucco Installation & Repair', category: 'Concrete' },
  ],
  'Interior & Finish': [
    { id: 'interior-paint', name: 'Interior Painting', category: 'Interior & Finish' },
    { id: 'drywall', name: 'Drywall Repair', category: 'Interior & Finish' },
    { id: 'flooring', name: 'Flooring Installation (Hardwood, Tile, Carpet)', category: 'Interior & Finish' },
    { id: 'kitchen-remodel', name: 'Kitchen Remodeling', category: 'Interior & Finish' },
    { id: 'bathroom-remodel', name: 'Bathroom Remodeling', category: 'Interior & Finish' },
    { id: 'basement-finish', name: 'Basement Finishing', category: 'Interior & Finish' },
    { id: 'attic-conversion', name: 'Attic Conversion', category: 'Interior & Finish' },
    { id: 'closet-org', name: 'Closet Organization Systems', category: 'Interior & Finish' },
    { id: 'crown-molding', name: 'Crown Molding & Trim', category: 'Interior & Finish' },
    { id: 'cabinet', name: 'Cabinet Installation & Refacing', category: 'Interior & Finish' },
    { id: 'wallpaper', name: 'Wallpaper Installation', category: 'Interior & Finish' },
    { id: 'furniture-assembly', name: 'Furniture Assembly', category: 'Interior & Finish' },
    { id: 'window-treatments', name: 'Window Treatments', category: 'Interior & Finish' },
  ],
  'Plumbing': [
    { id: 'plumbing-repair', name: 'General Plumbing Repair', category: 'Plumbing' },
    { id: 'drain-clean', name: 'Drain Cleaning', category: 'Plumbing' },
    { id: 'water-heater', name: 'Water Heater Installation', category: 'Plumbing' },
    { id: 'sewer-line', name: 'Sewer Line Repair', category: 'Plumbing' },
    { id: 'pipe-replace', name: 'Pipe Replacement', category: 'Plumbing' },
    { id: 'fixture-install', name: 'Fixture Installation (Sinks, Toilets, Faucets)', category: 'Plumbing' },
    { id: 'gas-line', name: 'Gas Line Installation', category: 'Plumbing' },
    { id: 'backflow', name: 'Backflow Prevention', category: 'Plumbing' },
    { id: 'sump-pump', name: 'Sump Pump Installation & Repair', category: 'Plumbing' },
    { id: 'septic', name: 'Septic System Repair', category: 'Plumbing' },
  ],
  'Electrical': [
    { id: 'electrical-repair', name: 'General Electrical Repair', category: 'Electrical' },
    { id: 'panel-upgrade', name: 'Panel Upgrades', category: 'Electrical' },
    { id: 'lighting', name: 'Lighting Installation', category: 'Electrical' },
    { id: 'ceiling-fan', name: 'Ceiling Fan Installation', category: 'Electrical' },
    { id: 'outlet-switch', name: 'Outlet & Switch Installation', category: 'Electrical' },
    { id: 'generator', name: 'Generator Installation', category: 'Electrical' },
    { id: 'ev-charger', name: 'EV Charger Installation', category: 'Electrical' },
    { id: 'smart-home', name: 'Smart Home Wiring', category: 'Electrical' },
    { id: 'wiring', name: 'Electrical Wiring', category: 'Electrical' },
  ],
  'HVAC': [
    { id: 'hvac-install', name: 'HVAC Installation', category: 'HVAC' },
    { id: 'hvac-repair', name: 'HVAC Repair', category: 'HVAC' },
    { id: 'ac-maintenance', name: 'AC Maintenance', category: 'HVAC' },
    { id: 'furnace-repair', name: 'Furnace Repair', category: 'HVAC' },
    { id: 'duct-clean', name: 'Duct Cleaning', category: 'HVAC' },
    { id: 'thermostat', name: 'Thermostat Installation', category: 'HVAC' },
    { id: 'fireplace', name: 'Fireplace Installation & Repair', category: 'HVAC' },
  ],
  'Exterior & Lifestyle': [
    { id: 'roofing', name: 'Roofing', category: 'Exterior & Lifestyle' },
    { id: 'siding', name: 'Siding', category: 'Exterior & Lifestyle' },
    { id: 'gutter', name: 'Gutter Installation & Repair', category: 'Exterior & Lifestyle' },
    { id: 'window-install', name: 'Window Installation', category: 'Exterior & Lifestyle' },
    { id: 'door-install', name: 'Door Installation', category: 'Exterior & Lifestyle' },
    { id: 'deck-patio', name: 'Deck & Patio Construction', category: 'Exterior & Lifestyle' },
    { id: 'fence', name: 'Fence Installation & Repair', category: 'Exterior & Lifestyle' },
    { id: 'exterior-paint', name: 'Exterior Painting', category: 'Exterior & Lifestyle' },
    { id: 'power-wash', name: 'Power Washing', category: 'Exterior & Lifestyle' },
    { id: 'landscaping', name: 'Landscaping', category: 'Exterior & Lifestyle' },
    { id: 'lawn-care', name: 'Lawn Care', category: 'Exterior & Lifestyle' },
    { id: 'pool', name: 'Pool Installation & Repair', category: 'Exterior & Lifestyle' },
    { id: 'hot-tub', name: 'Hot Tub Installation', category: 'Exterior & Lifestyle' },
  ],
  'Structural': [
    { id: 'foundation-repair', name: 'Foundation Repair', category: 'Structural' },
    { id: 'basement-waterproof', name: 'Basement Waterproofing', category: 'Structural' },
    { id: 'crack-repair', name: 'Crack Repair', category: 'Structural' },
    { id: 'structural-eng', name: 'Structural Engineering', category: 'Structural' },
    { id: 'crawl-space', name: 'Crawl Space Encapsulation', category: 'Structural' },
    { id: 'additions', name: 'Home Additions', category: 'Structural' },
    { id: 'demolition', name: 'Demolition', category: 'Structural' },
    { id: 'excavation', name: 'Excavation', category: 'Structural' },
    { id: 'new-home-build', name: 'New Home Build', category: 'Structural' },
  ],
  'Cleaning': [
    { id: 'house-cleaning', name: 'House Cleaning', category: 'Cleaning' },
    { id: 'deep-clean', name: 'Deep Clean', category: 'Cleaning' },
    { id: 'move-in-clean', name: 'Move-in Clean', category: 'Cleaning' },
    { id: 'move-out-clean', name: 'Move-out Clean', category: 'Cleaning' },
    { id: 'window-washing', name: 'Window Washing', category: 'Cleaning' },
    { id: 'carpet-cleaning', name: 'Carpet Cleaning', category: 'Cleaning' },
    { id: 'chimney-sweep', name: 'Chimney Sweep', category: 'Cleaning' },
    { id: 'mold-removal', name: 'Mold Removal', category: 'Cleaning' },
    { id: 'water-damage', name: 'Water Damage Cleanup', category: 'Cleaning' },
    { id: 'junk-removal', name: 'Junk Removal', category: 'Cleaning' },
  ],
  'Handyman': [
    { id: 'handyman-services', name: 'General Handyman Services', category: 'Handyman' },
    { id: 'carpentry-framing', name: 'Carpentry Framing', category: 'Handyman' },
    { id: 'carpentry-trim', name: 'Carpentry Trim', category: 'Handyman' },
    { id: 'small-repairs', name: 'Small Repairs', category: 'Handyman' },
    { id: 'assembly', name: 'Furniture & Equipment Assembly', category: 'Handyman' },
    { id: 'shelving', name: 'Shelving Installation', category: 'Handyman' },
    { id: 'picture-hanging', name: 'Picture Hanging', category: 'Handyman' },
    { id: 'door-adjustment', name: 'Door & Window Adjustment', category: 'Handyman' },
  ],
  'Pests': [
    { id: 'pest-control', name: 'Pest Control', category: 'Pests' },
    { id: 'termites', name: 'Termite Treatment', category: 'Pests' },
    { id: 'bed-bugs', name: 'Bed Bug Treatment', category: 'Pests' },
    { id: 'rodent-removal', name: 'Rodent Removal', category: 'Pests' },
    { id: 'wildlife-control', name: 'Wildlife Control', category: 'Pests' },
    { id: 'mosquito-control', name: 'Mosquito Control', category: 'Pests' },
    { id: 'ant-control', name: 'Ant Control', category: 'Pests' },
  ],
};

export const ALL_SERVICES: ServiceCategory[] = Object.values(SERVICE_CATEGORIES).flat();

export const SERVICE_CATEGORY_NAMES = Object.keys(SERVICE_CATEGORIES);

export function getServicesByCategory(category: string): ServiceCategory[] {
  return SERVICE_CATEGORIES[category as keyof typeof SERVICE_CATEGORIES] || [];
}

export function getServiceById(id: string): ServiceCategory | undefined {
  return ALL_SERVICES.find(service => service.id === id);
}
