<?php
// update_receipt_status.php
// Endpoint to update payment receipt status securely using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (isset($input['receipt_id']) && isset($input['status'])) {
        $receipt_id = intval($input['receipt_id']);
        $status = strval($input['status']);
        
        // Validate status enum
        if (!in_array($status, ['Pending', 'Approved', 'Rejected'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "حالة السند غير صالحة."], JSON_UNESCAPED_UNICODE);
            exit();
        }
        
        $query = "UPDATE payment_receipts SET status = ? WHERE id = ?";
        $stmt = $conn->prepare($query);
        if ($stmt) {
            $stmt->bind_param("si", $status, $receipt_id);
            if ($stmt->execute()) {
                echo json_encode(["status" => "success", "message" => "تم تحديث حالة السند المالي بنجاح."], JSON_UNESCAPED_UNICODE);
            } else {
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "فشل تحديث حالة السند المالي: " . $stmt->error], JSON_UNESCAPED_UNICODE);
            }
            $stmt->close();
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "خطأ في تهيئة الاستعلام."], JSON_UNESCAPED_UNICODE);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "المعاملات المطلوبة ناقصة."], JSON_UNESCAPED_UNICODE);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "طريقة الطلب غير مدعومة."], JSON_UNESCAPED_UNICODE);
}
?>
