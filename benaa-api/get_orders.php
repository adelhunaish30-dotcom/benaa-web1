<?php
// get_orders.php – Fetches all procurement orders from the orders table
include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    $sql = "SELECT id, user_id, customer_name, customer_phone, products_summary, total_amount, payment_method, status, created_at
            FROM orders
            ORDER BY created_at DESC";

    $result = $conn->query($sql);

    if ($result) {
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }
        http_response_code(200);
        echo json_encode($orders, JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "فشل جلب سجلات الطلبات: " . $conn->error
        ], JSON_UNESCAPED_UNICODE);
    }

} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method Not Allowed"], JSON_UNESCAPED_UNICODE);
}
?>