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
        return ['currency'=>get_woocommerce_currency(),'digits'=>$digits,'products'=>$products,'orders'=>wc_get_account_endpoint_url('orders'),'account'=>wc_get_page_permalink('myaccount')];
    }]);
});
// GET displays a review only. No account credentials or order details travel in the URL.
add_action('template_redirect', function(){
    if(!isset($_GET['tc_basket']))return;
    nocache_headers();
    if(!function_exists('WC') || !WC()->cart)wp_die('Store unavailable.');
    $raw=wp_unslash($_GET['tc_basket']);
    if(!is_string($raw)||strlen($raw)>2048)wp_die('Invalid basket.');
    $table=filter_var($_GET['tc_table']??null,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>12]]);
    if(!$table)wp_die('Choose a table in the app and try again.');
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
        if(!is_array($token) || $token['basket']!==$raw || $token['table']!==$table || !isset($_POST['tc_token']) || !is_string($_POST['tc_token']) || !hash_equals($token['value'],sanitize_text_field(wp_unslash($_POST['tc_token']))))wp_die('Review expired. Open your basket again.');
        $before=WC()->cart->get_cart();
        foreach($items as $id=>$qty){
            if(!apply_filters('woocommerce_add_to_cart_validation',true,$id,$qty) || !WC()->cart->add_to_cart($id,$qty,0,[],['tc_table'=>$table])){
                WC()->cart->set_cart_contents($before); WC()->cart->calculate_totals();wp_safe_redirect(wc_get_cart_url());exit;
            }
        }
        wp_safe_redirect(wc_get_checkout_url());exit;
    }
    WC()->session->set_customer_session_cookie(true); $token=wp_generate_password(32,false);WC()->session->set($key,['value'=>$token,'basket'=>$raw,'table'=>$table]);
    get_header();echo '<main><h1>Review your café order</h1><p>Table '.esc_html($table).'</p><ul>';
    foreach($items as $id=>$qty)echo '<li>'.esc_html(wc_get_product($id)->get_name()).' × '.esc_html($qty).'</li>';
    echo '</ul><p>These items will be added to your current cart. Confirm the final price and fulfillment at checkout.</p><form method="post"><input type="hidden" name="tc_token" value="'.esc_attr($token).'"><button>Continue to checkout</button></form></main>';get_footer();exit;
});

// Carry the selected table onto each app-originated order line. The web checkout
// still collects any billing fields required by the merchant or payment method.
add_action('woocommerce_checkout_create_order_line_item',function($item,$key,$values){
    if(isset($values['tc_table']))$item->add_meta_data('Table number',(int)$values['tc_table'],true);
},10,3);
// Per-order snapshot rather than incrementing a customer counter: a repeated
// completed transition cannot double-credit the same line.
add_action('woocommerce_order_status_completed',function($order_id){
    $order=wc_get_order($order_id);if(!$order || !$order->get_customer_id())return;
    $credit=[];
    foreach($order->get_items() as $item){
        if(!$item->get_meta('Table number'))continue;
        $id=$item->get_product_id();$credit[$id]=($credit[$id]??0)+(int)$item->get_quantity();
    }
    if($credit){$order->update_meta_data('_tc_item_stamps',$credit);$order->save();}
});
add_action('woocommerce_order_details_after_order_table',function($order){
    if(!$order->has_status('completed') || !get_current_user_id() || (int)$order->get_customer_id()!==get_current_user_id())return;
    $credit=$order->get_meta('_tc_item_stamps');if(!is_array($credit)||!$credit)return;
    echo '<section><h2>Stamps earned on this order</h2><ul>';
    foreach($credit as $id=>$qty)echo '<li>'.esc_html(get_the_title($id)).': '.esc_html($qty).'</li>';
    echo '</ul></section>';
});
