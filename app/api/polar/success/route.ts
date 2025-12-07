import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Extract checkout_id from query parameters
    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get('checkout_id');
    
    if (!checkoutId) {
      return NextResponse.json(
        { error: 'Missing checkout_id parameter' },
        { status: 400 }
      );
    }
    
    // Get Polar access token from environment variables
    const polarAccessToken = process.env.POLAR_ACCESS_TOKEN;
    
    if (!polarAccessToken) {
      console.error('POLAR_ACCESS_TOKEN is not configured');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }
    
    // Verify checkout with Polar API
    const polarApiUrl = `https://api.polar.sh/v1/checkouts/${checkoutId}`;
    
    const response = await fetch(polarApiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${polarAccessToken}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      console.error(`Polar API error: ${response.status} ${response.statusText}`);
      return NextResponse.json(
        { error: 'Failed to verify checkout with Polar' },
        { status: response.status }
      );
    }
    
    const checkoutData = await response.json();
    
    // Verify that the checkout is valid and completed
    // Adjust this condition based on Polar's API response structure
    if (checkoutData.status === 'completed' || checkoutData.state === 'completed') {
      // Redirect user back to plugin
      // Replace with your actual plugin URL or get it from checkout metadata
      const pluginUrl = checkoutData.metadata?.plugin_url || process.env.PLUGIN_URL || '/';
      
      return NextResponse.redirect(pluginUrl);
    } else {
      return NextResponse.json(
        { error: 'Checkout not completed', status: checkoutData.status || checkoutData.state },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error processing success callback:', error);
    return NextResponse.json(
      { error: 'Failed to process success callback' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Handle POST request for success webhook/callback
    const body = await request.json();
    
    // Process the success webhook
    // Add your success handling logic here
    
    return NextResponse.json({ 
      success: true,
      message: 'Success webhook received'
    });
  } catch (error) {
    console.error('Error processing success webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process success webhook' },
      { status: 500 }
    );
  }
}

