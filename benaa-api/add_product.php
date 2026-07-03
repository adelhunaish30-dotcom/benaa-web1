<?php
// add_product.php
// Secure endpoint to add products using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // استقبال جسم الطلب المشفر بصيغة JSON
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['id']) && isset($input['nameAr']) && isset($input['nameEn'])) {
        $id = strval($input['id']);
        $name_ar = strval($input['nameAr']);
        $name_en = strval($input['nameEn']);
        $category = strval($input['category']);
        $price = floatval($input['price']);
        $stock = intval($input['stock']);
        $unit_ar = strval($input['unitAr']);
        $unit_en = strval($input['unitEn']);
        $supplier = strval($input['supplier']);
        $image_url = strval($input['image']);
        
        // استخدام Prepared Statements للأمان والحماية
        $query = "INSERT INTO products (id, name_ar, name_en, category, price, stock, unit_ar, unit_en, supplier, image_url) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                  ON DUPLICATE KEY UPDATE name_ar = ?, name_en = ?, category = ?, price = ?, stock = ?, unit_ar = ?, unit_en = ?, supplier = ?, image_url = ?";
                  
        $stmt = $conn->prepare($query);
        if ($stmt) {
            $stmt->bind_param("ssssdisssssssdisss", 
                $id, $name_ar, $name_en, $category, $price, $stock, $unit_ar, $unit_en, $supplier, $image_url,
                $name_ar, $name_en, $category, $price, $stock, $unit_ar, $unit_en, $supplier, $image_url
            );
            
            if ($stmt->execute()) {
                echo json_encode(["status" => "success", "message" => "تم حفظ المنتج بنجاح في قاعدة البيانات", "product_id" => $id], JSON_UNESCAPED_UNICODE);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "فشل حفظ المنتج في قاعدة البيانات: " . $stmt->error], JSON_UNESCAPED_UNICODE);
            }
            $stmt->close();
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "خطأ في تهيئة الاستعلام"], JSON_UNESCAPED_UNICODE);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "بيانات المنتج غير مكتملة"], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الطلب غير مسموح بها"], JSON_UNESCAPED_UNICODE);
}
?>
