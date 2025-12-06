/**
 * Referral Cards
 * 
 * Help contractors make nice-looking cards to give to happy customers.
 * Contractor picks a before/after photo, we make a card with coupon code.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Camera, Download, Mail, Gift, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ReferralCardProps {
  contractorId: string;
  contractorName: string;
  contractorPhone: string;
  contractorEmail: string;
  onCardCreated: (card: ReferralCardData) => Promise<void>;
}

export interface ReferralCardData {
  id: string;
  photoUrl: string;
  couponCode: string;
  discountAmount: number;
  contractorInfo: {
    name: string;
    phone: string;
    email: string;
  };
  addresses?: string[];
}

const CARD_PRINT_COST = 1.20;
const DEFAULT_DISCOUNT = 50;

export function ReferralCards({
  contractorId,
  contractorName,
  contractorPhone,
  contractorEmail,
  onCardCreated,
}: ReferralCardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [cardText, setCardText] = useState(`Thanks for choosing ${contractorName}!`);
  const [discountAmount, setDiscountAmount] = useState(DEFAULT_DISCOUNT.toString());
  const [mailingAddresses, setMailingAddresses] = useState<string[]>(['']);
  const [isProcessing, setIsProcessing] = useState(false);

  const generateCouponCode = (): string => {
    return `REF${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    if (step === 1 && !photoPreview) {
      toast.error('Please select a photo');
      return;
    }
    if (step === 2) {
      // Generate preview
    }
    setStep((step + 1) as 1 | 2 | 3);
  };

  const handleAddAddress = () => {
    setMailingAddresses([...mailingAddresses, '']);
  };

  const handleAddressChange = (index: number, value: string) => {
    const newAddresses = [...mailingAddresses];
    newAddresses[index] = value;
    setMailingAddresses(newAddresses);
  };

  const handleDownload = async () => {
    if (!photoPreview) return;

    setIsProcessing(true);
    try {
      const couponCode = generateCouponCode();
      const cardData: ReferralCardData = {
        id: `card-${Date.now()}`,
        photoUrl: photoPreview,
        couponCode,
        discountAmount: parseFloat(discountAmount) || DEFAULT_DISCOUNT,
        contractorInfo: {
          name: contractorName,
          phone: contractorPhone,
          email: contractorEmail,
        },
      };

      // Generate PDF (in production, use a PDF library)
      await generateCardPDF(cardData, cardText);
      await onCardCreated(cardData);
      await trackReferralCard('created', contractorId, 'download');
      toast.success('Card downloaded!');
    } catch (error) {
      toast.error('Failed to download card');
      console.error('Referral card download error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMail = async () => {
    if (!photoPreview) return;

    const validAddresses = mailingAddresses.filter(addr => addr.trim() !== '');
    if (validAddresses.length === 0) {
      toast.error('Please enter at least one mailing address');
      return;
    }

    setIsProcessing(true);
    try {
      const couponCode = generateCouponCode();
      const cardData: ReferralCardData = {
        id: `card-${Date.now()}`,
        photoUrl: photoPreview,
        couponCode,
        discountAmount: parseFloat(discountAmount) || DEFAULT_DISCOUNT,
        contractorInfo: {
          name: contractorName,
          phone: contractorPhone,
          email: contractorEmail,
        },
        addresses: validAddresses,
      };

      const totalCost = validAddresses.length * CARD_PRINT_COST;
      
      // In production, process payment and mail cards
      await onCardCreated(cardData);
      await trackReferralCard('mailed', contractorId, 'mail', validAddresses.length, totalCost);
      toast.success(`${validAddresses.length} cards will be mailed for $${totalCost.toFixed(2)}`);
    } catch (error) {
      toast.error('Failed to process mailing');
      console.error('Referral card mail error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Create Referral Cards</h3>
        <p className="text-sm text-gray-600">
          Make professional referral cards with before/after photos and discount codes.
        </p>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Pick Your Best Photo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {photoPreview ? (
              <div className="space-y-3">
                <img
                  src={photoPreview}
                  alt="Selected photo"
                  className="w-full rounded-lg border border-gray-200"
                />
                <Button
                  onClick={() => {
                    setPhoto(null);
                    setPhotoPreview(null);
                  }}
                  variant="outline"
                  size="sm"
                >
                  Choose Different Photo
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Camera className="w-10 h-10 mb-3 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            )}

            <Button
              onClick={handleNext}
              disabled={!photoPreview}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Next: Preview Card
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Preview & Edit</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {photoPreview && (
              <div className="border-2 border-gray-200 rounded-lg p-4 bg-white">
                <div className="aspect-[3/4] bg-gray-100 rounded-lg mb-4 overflow-hidden">
                  <img
                    src={photoPreview}
                    alt="Card preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2 text-center">
                  <p className="font-semibold text-lg">{cardText}</p>
                  <div className="bg-blue-100 rounded-lg p-3">
                    <p className="text-sm text-gray-600 mb-1">Use code:</p>
                    <p className="text-2xl font-bold text-blue-600">
                      SAVE${discountAmount}
                    </p>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>{contractorName}</p>
                    <p>{contractorPhone}</p>
                    <p>{contractorEmail}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <Label htmlFor="card-text">Card Message</Label>
                <Textarea
                  id="card-text"
                  value={cardText}
                  onChange={(e) => setCardText(e.target.value)}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="discount">Discount Amount ($)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    id="discount"
                    type="number"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="pl-7"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Next: Download or Mail
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Download or Mail</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                onClick={handleDownload}
                disabled={isProcessing}
                className="h-auto py-6 flex flex-col items-center gap-2"
                variant="outline"
              >
                <Download className="w-6 h-6" />
                <div className="text-center">
                  <div className="font-medium">Download Free</div>
                  <div className="text-xs text-gray-500">Print at home</div>
                </div>
              </Button>

              <Button
                onClick={() => {
                  // Show mailing form
                  const addresses = [...mailingAddresses];
                  setMailingAddresses(addresses);
                }}
                disabled={isProcessing}
                className="h-auto py-6 flex flex-col items-center gap-2"
                variant="outline"
              >
                <Mail className="w-6 h-6" />
                <div className="text-center">
                  <div className="font-medium">Mail Cards</div>
                  <div className="text-xs text-gray-500">${CARD_PRINT_COST.toFixed(2)} per card</div>
                </div>
              </Button>
            </div>

            {mailingAddresses.length > 0 && (
              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label>Mailing Addresses</Label>
                  <Button
                    onClick={handleAddAddress}
                    variant="ghost"
                    size="sm"
                  >
                    + Add Address
                  </Button>
                </div>
                {mailingAddresses.map((address, index) => (
                  <Textarea
                    key={index}
                    value={address}
                    onChange={(e) => handleAddressChange(index, e.target.value)}
                    placeholder="Full address including name, street, city, state, zip"
                    rows={3}
                  />
                ))}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total cost:</span>
                    <span className="font-semibold">
                      ${(mailingAddresses.filter(a => a.trim()).length * CARD_PRINT_COST).toFixed(2)}
                    </span>
                  </div>
                </div>
                <Button
                  onClick={handleMail}
                  disabled={isProcessing || mailingAddresses.every(a => !a.trim())}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Mail {mailingAddresses.filter(a => a.trim()).length} Cards
                </Button>
              </div>
            )}

            <Button
              onClick={() => setStep(2)}
              variant="outline"
              className="w-full"
            >
              Back to Preview
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Generate PDF (simplified - in production use jsPDF or similar)
async function generateCardPDF(cardData: ReferralCardData, text: string): Promise<void> {
  // In production, create PDF with card design
  // For now, just log
  console.log('Generating PDF for card:', cardData.id);
}

// Analytics tracking
async function trackReferralCard(
  action: 'created' | 'mailed' | 'used',
  contractorId: string,
  method: 'download' | 'mail',
  cardCount?: number,
  totalCost?: number
): Promise<void> {
  try {
    const data = {
      action,
      contractorId,
      method,
      cardCount,
      totalCost,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `referral-card-${contractorId}-${Date.now()}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'referral-card-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      created: 0,
      downloaded: 0,
      mailed: 0,
      cardsMailed: 0,
      totalMailingCost: 0,
      couponCodesUsed: 0,
    };

    if (action === 'created') {
      stats.created++;
      if (method === 'download') stats.downloaded++;
      if (method === 'mail') {
        stats.mailed++;
        if (cardCount) stats.cardsMailed += cardCount;
        if (totalCost) stats.totalMailingCost += totalCost;
      }
    } else if (action === 'used') {
      stats.couponCodesUsed++;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track referral card analytics:', error);
  }
}

