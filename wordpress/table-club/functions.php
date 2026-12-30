<?php
defined('ABSPATH') || exit;
add_action('after_setup_theme', function(){ add_theme_support('woocommerce'); add_theme_support('title-tag'); });
add_action('wp_enqueue_scripts', function(){ wp_enqueue_style('table-club', get_stylesheet_uri(), [], '0.1.0'); });
function tc_orderable($p){
    return $p && $p->get_status()==='publish' && !post_password_required($p->get_id()) && $p->is_visible() && $p->is_type('simple') && $p->is_purchasable() && $p->is_in_stock();
}
add_action('rest_api_init', function(){
    register_rest_route('table-club/v1','/menu', ['methods'=>'GET','permission_callback'=>'__return_true','callback'=>function(){
        if(!function_exists('wc_get_products')) return new WP_Error('store_offline','WooCommerce unavailable.',['status'=>503]);
        $products=[]; $digits=wc_get_price_decimals();
        foreach(wc_get_products(['status'=>'publish','type'=>'simple','limit'=>50,'orderby'=>'menu_order','order'=>'ASC']) as $p){
            if(!tc_orderable($p)) continue;
            $max=$p->get_max_purchase_quantity();
            $terms=get_the_terms($p->get_id(),'product_cat');
            $category=is_array($terms) && $terms ? reset($terms)->name : 'Other';
            $products[]=['category'=>$category,'description'=>wp_strip_all_tags($p->get_short_description()),'id'=>$p->get_id(),'name'=>$p->get_name(),'amount'=>(int)round(wc_get_price_to_display($p)*pow(10,$digits)), 'max'=>$max<0?20:min(20,$max),'image'=>wp_get_attachment_image_url($p->get_image_id(),'medium')?:''];
        }
        return ['currency'=>get_woocommerce_currency(),'digits'=>$digits,'products'=>$products,'account'=>wc_get_page_permalink('myaccount')];
    }]);
});
// GET displays a review only. No account credentials or order details travel in the URL.
add_action('template_redirect', function(){
    if(!isset($_GET['tc_basket']))return;
    nocache_headers();
    if(!function_exists('WC') || !WC()->cart)wp_die('Store unavailable.');
    $raw=wp_unslash($_GET['tc_basket']);
    if(!is_string($raw)||strlen($raw)>2048)wp_die('Invalid basket.');
    $items=[];
    foreach(explode(',',$raw) as $line){
        if(!preg_match('/^([1-9]\d{0,9}):([1-9]\d?)$/D',$line,$m))wp_die('Invalid item.');
        $id=(int)$m[1]; $qty=(int)$m[2]; $p=wc_get_product($id);
        if(isset($items[$id])||!tc_orderable($p)||$qty>20||($p->get_max_purchase_quantity()>=0 && $qty>$p->get_max_purchase_quantity()))wp_die('An item is no longer available in this quantity. Return to the app to adjust your basket.');
        $items[$id]=$qty;
    }
    // Bind review to Woo's browser session, including logged-out customers.
    $key='tc_basket_token';
    if($_SERVER['REQUEST_METHOD']==='POST'){
        $token=WC()->session->get($key); WC()->session->__unset($key);
        if(!is_array($token) || $token['basket']!==$raw || !isset($_POST['tc_token']) || !is_string($_POST['tc_token']) || !hash_equals($token['value'],sanitize_text_field(wp_unslash($_POST['tc_token']))))wp_die('Review expired. Open your basket again.');
        $before=WC()->cart->get_cart();
        foreach($items as $id=>$qty){
            if(!apply_filters('woocommerce_add_to_cart_validation',true,$id,$qty) || !WC()->cart->add_to_cart($id,$qty)){
                WC()->cart->set_cart_contents($before); WC()->cart->calculate_totals();wp_safe_redirect(wc_get_cart_url());exit;
            }
        }
        wp_safe_redirect(wc_get_checkout_url());exit;
    }
    WC()->session->set_customer_session_cookie(true); $token=wp_generate_password(32,false);WC()->session->set($key,['value'=>$token,'basket'=>$raw]);
    get_header();echo '<main><h1>Review your café order</h1><ul>';
    foreach($items as $id=>$qty)echo '<li>'.esc_html(wc_get_product($id)->get_name()).' × '.esc_html($qty).'</li>';
    echo '</ul><p>These items will be added to your current cart. Confirm the final price and fulfillment at checkout.</p><form method="post"><input type="hidden" name="tc_token" value="'.esc_attr($token).'"><button>Continue to checkout</button></form></main>';get_footer();exit;
});
