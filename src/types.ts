export interface MessageCard {
  id: string;
  to: string;
  from: string;
  content: string;
  signature?: string; // Base64 png structure representation of hand-drawn signature
  bgPattern: 'classic-red' | 'brown-receipt' | 'fries-yellow' | 'crisp-white';
  timestamp: string;
}

export interface SavedBag {
  id: string;
  card: MessageCard;
  sealedAt: string;
  bagTitle: string;
  bagCheckboxState: {
    fries: boolean;
    burger: boolean;
    drink: boolean;
    icecream: boolean;
  };
}
