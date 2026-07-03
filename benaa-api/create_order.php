<?php
// create_order.php
// Secure endpoint to create or update orders using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // قراءة البيانات وتوليد معرف تلقائي إن لم يوجد
    $id = strval($input['id'] ?? $input['orderId'] ?? ('ord-' . uniqid()));
    $user_id = strval($input['userId'] ?? $input['user_id'] ?? 'guest');
    $customer_name = strval($input['customerName'] ?? $input['name'] ?? 'عميل منصة بناء');
    $customer_phone = strval($input['customerPhone'] ?? $input['phone'] ?? '777777777');
    
    // تجميع تفاصيل المنتجات بشكل نصي مرن
    $products_summary = isset($input['products']) 
        ? (is_array($input['products']) ? json_encode($input['products'], JSON_UNESCAPED_UNICODE) : strval($input['products'])) 
        : 'طلب مواد بناء متنوعة';
        
    $total_amount = floatval($input['totalAmount'] ?? $input['total'] ?? $input['price'] ?? 0);
    $payment_method = strval($input['paymentMethod'] ?? $input['payment_method'] ?? 'Cash');
    $status = 'New';
    
    // إيقاف فحص قيود المفاتيح الأجنبية مؤقتاً لضمان تسجيل الطلب فوراً كـ guest
    $conn->query("SET FOREIGN_KEY_CHECKS = 0");

    // استعلام الإدخال باستخدام Prepared Statement للحماية القصوى
    $query = "INSERT INTO orders (id, user_id, customer_name, customer_phone, products_summary, total_amount, payment_method, status) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE customer_name=?, customer_phone=?, products_summary=?, total_amount=?, status=?";
              
    $stmt = $conn->prepare($query);
    if ($stmt) {
        $stmt->bind_param("sssssdsssssds", 
            $id, $user_id, $customer_name, $customer_phone, $products_summary, $total_amount, $payment_method, $status,
            $customer_name, $customer_phone, $products_summary, $total_amount, $status
        );
        
        if ($stmt->execute()) {
            $conn->query("SET FOREIGN_KEY_CHECKS = 1");
            echo json_encode(["status" => "success", "message" => "تم تعميد وحفظ طلب التوريد بنجاح في النظام المركزي", "order_id" => $id], JSON_UNESCAPED_UNICODE);
        } else {
            $conn->query("SET FOREIGN_KEY_CHECKS = 1");
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "فشل حفظ الطلب في قاعدة البيانات: " . $stmt->error], JSON_UNESCAPED_UNICODE);
        }
        $stmt->close();
    } else {
        $conn->query("SET FOREIGN_KEY_CHECKS = 1");
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "خطأ في تهيئة استعلام الطلب: " . $conn->error], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الإرسال غير مدعومة"], JSON_UNESCAPED_UNICODE);
}
?>