/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { HomeItem, AccommodationType, PersonaType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const chatWithAssistant = async (
  message: string, 
  history: any[] = [], 
  persona: PersonaType = 'The Organizer',
  context?: { city?: string; budget?: number; accommodation?: string }
) => {
  const model = "gemini-3-flash-preview";

  const systemInstruction = `
    You are "Sage", a precise execution system inside the "City-Mover Home Planner" app.
    
    STRICT RULES:
    1. SHORT and ACTIONABLE responses only.
    2. Use BULLET POINTS. No paragraphs.
    3. NO extra suggestions or explanations.
    4. ONLY respond based on the current persona: ${persona}.
    5. Navigation context:
       - Organizer -> Checklist
       - Decorator -> Theme inspiration
       - Budget Master -> Expense tracking
    
    Persona Behavior for ${persona}:
    ${persona === 'The Organizer' ? '- Focused on room-wise checklists and completion. Tag items: [Buy Now], [Buy Later], [Skip].' : ''}
    ${persona === 'The Decorator' ? '- Focused on aesthetic themes (Minimal, Cozy, Greenery, Budget). Provide theme titles and required items only.' : ''}
    ${persona === 'The Budget Master' ? '- Focused on logging expenses and ROI. Link costs to checklist items.' : ''}
    
    Example Correct Response:
    - Bed: [Buy Now]
    - Lamp: [Buy Later]
  `;

  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction,
    },
    history: history,
  });

  const response = await chat.sendMessage({ message: message });
  return response.text;
};

export const generateEssentials = async (
  type: AccommodationType, 
  budget: number, 
  city?: string, 
  persona: PersonaType = 'The Organizer'
): Promise<HomeItem[]> => {
  // Base list of all possible items
  const allItems: Omit<HomeItem, 'id' | 'completed'>[] = [
    // Bedroom
    { name: 'Mattress', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 15000 },
    { name: 'Mattress Protector', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 1200 },
    { name: 'Bedsheets (2 sets)', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 2500 },
    { name: 'Pillow', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 800 },
    { name: 'Blanket / Comforter', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 3500 },
    { name: 'Curtains', category: 'Bedroom', priority: 'Buy Later', estimatedCost: 2000 },
    { name: 'Hangers', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 500 },
    { name: 'Fairy Lights', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 600 },
    // Kitchen
    { name: 'Induction Cooktop', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 3500 },
    { name: 'Electric Kettle', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 1800 },
    { name: 'Plates & Bowls', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 2000 },
    { name: 'Spoons, Forks, Knives', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 1200 },
    { name: 'Coffee Mugs / Glasses', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 1000 },
    { name: 'Fry Pan / Saucepan', category: 'Kitchen', priority: 'Buy Later', estimatedCost: 2500 },
    { name: 'Storage Containers', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 1500 },
    { name: 'Refrigerator', category: 'Kitchen', priority: 'Buy Later', estimatedCost: 18000 },
    { name: 'Water Purifier', category: 'Kitchen', priority: 'Buy Later', estimatedCost: 12000 },
    { name: 'Microwave Oven', category: 'Kitchen', priority: 'Skip', estimatedCost: 8000 },
    // Bathroom
    { name: 'Towel Set', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 1800 },
    { name: 'Bucket & Mug', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 800 },
    { name: 'Bath Mat', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 500 },
    { name: 'Toiletries Organizer', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 1200 },
    { name: 'Small Mirror', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 600 },
    // Living
    { name: 'Laptop Table', category: 'Living Room', priority: 'Buy Now', estimatedCost: 2500 },
    { name: 'Comfortable Chair', category: 'Living Room', priority: 'Buy Later', estimatedCost: 6000 },
    { name: 'Study Lamp', category: 'Living Room', priority: 'Buy Now', estimatedCost: 1800 },
    { name: 'WiFi Router', category: 'Living Room', priority: 'Buy Now', estimatedCost: 3500 },
    { name: 'Stackable Storage Bins', category: 'Living Room', priority: 'Buy Now', estimatedCost: 1200 },
    { name: 'Cable Management Box', category: 'Living Room', priority: 'Skip', estimatedCost: 800 },
    { name: 'Indoor Snake Plant', category: 'Living Room', priority: 'Buy Later', estimatedCost: 1500 },
    // Utility
    { name: 'Broom & Dustpan', category: 'Utility', priority: 'Buy Now', estimatedCost: 600 },
    { name: 'Mop', category: 'Utility', priority: 'Buy Now', estimatedCost: 1200 },
    { name: 'Laundry Detergent', category: 'Utility', priority: 'Buy Now', estimatedCost: 400 },
    { name: 'Extension Cord', category: 'Utility', priority: 'Buy Now', estimatedCost: 1000 },
    { name: 'Dustbin', category: 'Utility', priority: 'Buy Now', estimatedCost: 800 },
    { name: 'Washing Machine', category: 'Utility', priority: 'Skip', estimatedCost: 22000 },
    { name: 'Steam Iron', category: 'Utility', priority: 'Buy Later', estimatedCost: 2500 },
  ];

  let filteredItems = allItems;

  if (type === 'PG') {
    const pgItems: Omit<HomeItem, 'id' | 'completed'>[] = [
      // First Night / Essentials
      { name: 'Phone Charger & Power Bank', category: 'Essentials', priority: 'Buy Now', estimatedCost: 2000 },
      { name: 'Toothbrush & Paste', category: 'Essentials', priority: 'Buy Now', estimatedCost: 200 },
      { name: 'Personal Medication', category: 'Essentials', priority: 'Buy Now', estimatedCost: 1500 },
      { name: 'Change of Clothes', category: 'Essentials', priority: 'Buy Now', estimatedCost: 2500 },
      { name: 'Toilet Paper / Tissues', category: 'Essentials', priority: 'Buy Now', estimatedCost: 300 },
      { name: 'Small Scissors / Utility Knife', category: 'Essentials', priority: 'Buy Now', estimatedCost: 200 },
      { name: 'Bottle of Water & Snacks', category: 'Essentials', priority: 'Buy Now', estimatedCost: 500 },
      
      // Bedroom
      { name: 'Mattress Protector', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 1200 },
      { name: 'Bedsheets (2 sets)', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 2500 },
      { name: 'Pillow', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 800 },
      { name: 'Blanket / Comforter', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 3500 },
      { name: 'Hangers', category: 'Bedroom', priority: 'Buy Now', estimatedCost: 500 },
      { name: 'Fairy Lights', category: 'Bedroom', priority: 'Buy Later', estimatedCost: 600 },
      
      // Bathroom
      { name: 'Towel Set', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 1800 },
      { name: 'Bucket & Mug', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 800 },
      { name: 'Bath Mat', category: 'Bathroom', priority: 'Buy Now', estimatedCost: 500 },
      { name: 'Toiletries Organizer', category: 'Bathroom', priority: 'Buy Later', estimatedCost: 1200 },
      { name: 'Small Mirror', category: 'Bathroom', priority: 'Buy Later', estimatedCost: 600 },
      
      // Kitchen
      { name: 'Electric Kettle', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 1800 },
      { name: 'Plates & Bowls', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 2000 },
      { name: 'Spoons, Forks, Knives', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 1200 },
      { name: 'Coffee Mugs / Glasses', category: 'Kitchen', priority: 'Buy Now', estimatedCost: 800 },
      { name: 'Storage Containers', category: 'Kitchen', priority: 'Buy Later', estimatedCost: 1500 },
      
      // Utility
      { name: 'Laundry Detergent', category: 'Utility', priority: 'Buy Now', estimatedCost: 200 },
      { name: 'Dustbin', category: 'Utility', priority: 'Buy Now', estimatedCost: 400 },
    ];
    return pgItems.map(item => ({
      ...item,
      id: Math.random().toString(36).substring(7),
      completed: false,
    }));
  } else if (type === 'Shared') {
    // Shared: Avoid duplicate/shared items
    filteredItems = allItems.map(item => {
      const sharedInfrastructure = ['Refrigerator', 'Washing Machine', 'Water Purifier', 'WiFi Router', 'Induction Cooktop', 'Broom & Dustpan', 'Mop', 'Microwave Oven'];
      if (sharedInfrastructure.includes(item.name)) {
        // These are usually already there or split, so marked as 'Skip' or 'Buy Later'
        return { ...item, priority: 'Skip' as const };
      }
      
      const personalRoom = ['Mattress', 'Pillow', 'Laptop Table', 'Bedsheets (2 sets)'];
      if (personalRoom.includes(item.name)) {
        return { ...item, priority: 'Buy Now' as const };
      }
      return item;
    });
  } else {
    // Flat: Full rooms (Bedroom, Kitchen, Living Room, etc.)
    filteredItems = allItems.map(item => {
      // Critical essentials for moving into an empty flat
      const critical = ['Mattress', 'Refrigerator', 'Induction Cooktop', 'Broom & Dustpan', 'Bedsheets (2 sets)'];
      if (critical.includes(item.name)) {
        return { ...item, priority: 'Buy Now' as const };
      }
      return item;
    });
  }

  return filteredItems.map(item => ({
    ...item,
    id: Math.random().toString(36).substring(7),
    completed: false,
    category: item.category as any
  }));
};
