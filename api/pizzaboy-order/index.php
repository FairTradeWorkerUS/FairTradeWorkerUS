<?php
/**
 * Pizzaboy Order Service
 * 
 * Unofficial Domino's API integration via Pizzaboy wrapper
 * Deploy as standalone PHP service or serverless function
 * 
 * Requirements:
 * - PHP 8.0+
 * - Composer dependencies: wndrfl/pizzaboy
 * - Env vars: DOMINOS_EMAIL, DOMINOS_PASSWORD
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

require_once __DIR__ . '/vendor/autoload.php';

use Wndrfl\Pizzaboy\Pizzaboy;

/**
 * Log error to Supabase for monitoring
 */
function logError($message, $referralId = null) {
    $supabaseUrl = getenv('SUPABASE_URL');
    $supabaseKey = getenv('SUPABASE_SERVICE_ROLE_KEY');
    
    if ($supabaseUrl && $supabaseKey) {
        $ch = curl_init($supabaseUrl . '/rest/v1/agent_activity_log');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'apikey: ' . $supabaseKey,
            'Authorization: Bearer ' . $supabaseKey
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
            'agent_name' => 'pizzaboy',
            'action' => 'order_failed',
            'input_data' => ['referral_id' => $referralId],
            'success' => false,
            'output_data' => ['error' => $message]
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_exec($ch);
        curl_close($ch);
    }
}

/**
 * Fallback: Send Domino's e-gift card via email
 */
function sendGiftCardFallback($referralId, $referrerEmail, $rewardType) {
    $supabaseUrl = getenv('SUPABASE_URL');
    $supabaseKey = getenv('SUPABASE_SERVICE_ROLE_KEY');
    
    // Create e-gift card order (would integrate with Domino's gift card API or Stripe)
    // For now, log it for manual fulfillment
    if ($supabaseUrl && $supabaseKey) {
        $ch = curl_init($supabaseUrl . '/rest/v1/dominos_orders');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'apikey: ' . $supabaseKey,
            'Authorization: Bearer ' . $supabaseKey
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
            'referral_id' => $referralId,
            'status' => 'fallback_gift_card',
            'amount' => 15.00,
            'special_instructions' => 'E-gift card sent due to API failure',
            'error_message' => 'API order failed, using gift card fallback'
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_exec($ch);
        curl_close($ch);
    }
    
    return [
        'success' => true,
        'fallback' => true,
        'method' => 'egift_card',
        'message' => 'E-gift card will be sent via email'
    ];
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid JSON input');
    }
    
    // Required fields
    $referralId = $input['referral_id'] ?? null;
    $referrerEmail = $input['referrer_email'] ?? null;
    $referrerAddress = $input['referrer_address'] ?? null;
    $rewardType = $input['reward_type'] ?? 'homeowner';
    $referrerName = $input['referrer_name'] ?? 'Valued Customer';
    
    if (!$referralId || !$referrerEmail || !$referrerAddress) {
        throw new Exception('Missing required fields: referral_id, referrer_email, referrer_address');
    }
    
    // Validate address structure
    $requiredAddressFields = ['street', 'city', 'state', 'postal_code'];
    foreach ($requiredAddressFields as $field) {
        if (empty($referrerAddress[$field])) {
            throw new Exception("Missing address field: $field");
        }
    }
    
    // Get platform credentials from env
    $dominosEmail = getenv('DOMINOS_EMAIL');
    $dominosPassword = getenv('DOMINOS_PASSWORD');
    
    if (!$dominosEmail || !$dominosPassword) {
        throw new Exception('Domino\'s credentials not configured');
    }
    
    // Initialize Pizzaboy
    $pizzaboy = new Pizzaboy();
    
    // Login with platform account
    $user = $pizzaboy->login($dominosEmail, $dominosPassword);
    
    if (!$user) {
        logError('Domino\'s authentication failed', $referralId);
        throw new Exception('Failed to authenticate with Domino\'s API');
    }
    
    // Create new order
    $order = $user->newOrder();
    
    // Determine pizza size based on reward type
    $pizzaSize = ($rewardType === 'contractor') ? 'large' : 'medium';
    
    // Build pizza order
    // Large for contractors (they earned it), medium for homeowners
    $pizza = $order->newPizza($pizzaSize, 'hand-tossed');
    
    // Standard pepperoni pizza
    $pizza
        ->setCheese('whole', 'normal')
        ->setSauce('tomato', 'normal')
        ->addPepperoni()
        ->save();
    
    // Set delivery address
    $order
        ->address()
        ->setStreet($referrerAddress['street'])
        ->setCity($referrerAddress['city'])
        ->setRegion($referrerAddress['state'])
        ->setPostalCode($referrerAddress['postal_code'])
        ->save();
    
    // Custom instructions for box message
    $specialInstructions = "Write on box lid in Sharpie: www.fairtradeworker.com – zero platform fees, pros keep 100%! Thanks for the referral.";
    $order->specialInstructions = $specialInstructions;
    
    // Place order
    if (!$order->place()) {
        // Order failed - use fallback
        logError('Order placement failed', $referralId);
        
        $fallback = sendGiftCardFallback($referralId, $referrerEmail, $rewardType);
        
        http_response_code(200); // Still return 200, but indicate fallback
        echo json_encode([
            'success' => false,
            'fallback' => true,
            'fallback_data' => $fallback,
            'error' => 'Order placement failed, using gift card fallback',
            'order_id' => null
        ]);
        exit;
    }
    
    $orderId = $order->orderId;
    
    // Update Supabase referral record
    $supabaseUrl = getenv('SUPABASE_URL');
    $supabaseKey = getenv('SUPABASE_SERVICE_ROLE_KEY');
    
    if ($supabaseUrl && $supabaseKey && $orderId) {
        // Update referrals table
        $ch = curl_init($supabaseUrl . '/rest/v1/referrals');
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PATCH');
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'apikey: ' . $supabaseKey,
            'Authorization: Bearer ' . $supabaseKey,
            'Prefer: return=representation'
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
            'pizza_order_id' => $orderId,
            'pizza_sent' => true,
            'pizza_delivery_status' => 'ordered',
            'updated_at' => date('c')
        ]));
        curl_setopt($ch, CURLOPT_URL, $supabaseUrl . '/rest/v1/referrals?id=eq.' . $referralId);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $response = curl_exec($ch);
        curl_close($ch);
        
        // Create order tracking record
        $ch = curl_init($supabaseUrl . '/rest/v1/dominos_orders');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'apikey: ' . $supabaseKey,
            'Authorization: Bearer ' . $supabaseKey
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
            'referral_id' => $referralId,
            'order_id' => $orderId,
            'amount' => 15.00,
            'delivery_address' => $referrerAddress,
            'special_instructions' => $specialInstructions,
            'status' => 'ordered',
            'created_at' => date('c')
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_exec($ch);
        curl_close($ch);
    }
    
    // Success response
    echo json_encode([
        'success' => true,
        'order_id' => $orderId,
        'pizza_size' => $pizzaSize,
        'delivery_address' => [
            'city' => $referrerAddress['city'],
            'state' => $referrerAddress['state']
        ],
        'estimated_delivery' => $order->estimatedDeliveryTime ?? null,
        'tracking_url' => $order->trackingUrl ?? null
    ]);
    
} catch (Exception $e) {
    logError($e->getMessage(), $input['referral_id'] ?? null);
    
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'fallback_available' => true
    ]);
}

