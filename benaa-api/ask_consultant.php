<?php
// ask_consultant.php
// Secure endpoint to save consultation requests using prepared statements.

include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    // Map frontend field names to the consultations table columns
    $id             = isset($input['id'])            ? trim(strval($input['id']))            : ('CONS-' . rand(10000, 99999));
    $customer_name  = isset($input['customerName'])  ? trim(strval($input['customerName']))  : '';
    $customer_email = isset($input['customerEmail']) ? trim(strval($input['customerEmail'])) : '';
    $customer_phone = isset($input['customerPhone']) ? trim(strval($input['customerPhone'])) : '';
    $message        = isset($input['message'])       ? trim(strval($input['message']))       : '';
    $status         = isset($input['status'])        ? trim(strval($input['status']))        : 'Pending';

    // Validate required fields
    if (empty($customer_name) || empty($customer_phone)) {
        http_response_code(400);
        echo json_encode([
            "status"  => "error",
            "message" => "الاسم ورقم الهاتف مطلوبان"
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Insert using a prepared statement for security
    $query = "INSERT INTO consultations (id, customer_name, customer_email, customer_phone, message, status)
              VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($query);

    if ($stmt) {
        $stmt->bind_param("ssssss", $id, $customer_name, $customer_email, $customer_phone, $message, $status);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode([
                "status"  => "success",
                "message" => "تم حفظ طلب الاستشارة بنجاح",
                "id"      => $id
            ], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode([
                "status"  => "error",
                "message" => "فشل حفظ الطلب: " . $stmt->error
            ], JSON_UNESCAPED_UNICODE);
        }
        $stmt->close();
    } else {
        http_response_code(500);
        echo json_encode([
            "status"  => "error",
            "message" => "خطأ في تهيئة الاستعلام: " . $conn->error
        ], JSON_UNESCAPED_UNICODE);
    }

} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method Not Allowed"], JSON_UNESCAPED_UNICODE);
}
?>