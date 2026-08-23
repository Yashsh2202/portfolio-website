-- ==============================================================================
-- Multi-Recharge & Fintech B2B Platform
-- Database Schema for MySQL / PostgreSQL
-- Engine: InnoDB
-- ==============================================================================

-- 1. Users (Retailers)
CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mobile_number VARCHAR(15) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    kyc_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_mobile (mobile_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 2. Wallets
CREATE TABLE wallets (
    wallet_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'INR',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_wallet_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_wallet_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 3. Commission Slabs
CREATE TABLE commission_slabs (
    slab_id INT AUTO_INCREMENT PRIMARY KEY,
    operator_name VARCHAR(50) NOT NULL, -- e.g., Jio, Airtel, Vi, BSNL
    service_type ENUM('PREPAID', 'POSTPAID', 'DTH', 'BBPS') NOT NULL,
    commission_type ENUM('PERCENTAGE', 'FLAT') NOT NULL,
    commission_value DECIMAL(10, 4) NOT NULL, -- e.g., 2.50 for 2.5%, or 10.00 for flat 10 INR
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_operator_service (operator_name, service_type),
    INDEX idx_operator_service (operator_name, service_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 4. Transactions
CREATE TABLE transactions (
    transaction_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_ref VARCHAR(100) UNIQUE NOT NULL, -- Unique internal reference (e.g., txn_178...)
    user_id BIGINT NOT NULL,
    operator VARCHAR(50) NOT NULL,
    service_type ENUM('PREPAID', 'POSTPAID', 'DTH', 'BBPS') NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    commission_earned DECIMAL(10, 2) DEFAULT 0.00,
    provider_response_id VARCHAR(255), -- Reference ID returned by the 3rd party provider
    status ENUM('SUCCESS', 'PENDING', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    request_payload JSON, -- Optional: Store raw request for debugging
    response_payload JSON, -- Optional: Store raw response for debugging
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_transaction_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
    INDEX idx_transaction_user (user_id),
    INDEX idx_transaction_ref (transaction_ref),
    INDEX idx_transaction_status (status),
    INDEX idx_transaction_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==============================================================================
-- EXAMPLE: Secure Recharge Transaction Block (ACID properties)
-- Safely deduct the recharge amount and create a pending transaction log.
-- ==============================================================================

/*
DELIMITER //

CREATE PROCEDURE ProcessRecharge(
    IN p_user_id BIGINT,
    IN p_amount DECIMAL(10,2),
    IN p_operator VARCHAR(50),
    IN p_service_type VARCHAR(20),
    IN p_txn_ref VARCHAR(100),
    OUT p_status VARCHAR(20),
    OUT p_message VARCHAR(255)
)
BEGIN
    -- Declare variables for balance checking
    DECLARE v_current_balance DECIMAL(15,2);

    -- Exit handler for SQL exceptions (rollback on any error)
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_status = 'FAILED';
        SET p_message = 'Transaction failed due to internal error. Rolled back.';
    END;

    -- Start the atomic transaction
    START TRANSACTION;

    -- 1. Lock the user's wallet row for update to prevent race conditions (Pessimistic Locking)
    SELECT balance INTO v_current_balance
    FROM wallets
    WHERE user_id = p_user_id
    FOR UPDATE;

    -- 2. Check if the user has sufficient balance
    IF v_current_balance >= p_amount THEN

        -- 3. Deduct the amount from the wallet
        UPDATE wallets
        SET balance = balance - p_amount
        WHERE user_id = p_user_id;

        -- 4. Insert a new 'PENDING' record into the transactions table
        INSERT INTO transactions (
            transaction_ref,
            user_id,
            operator,
            service_type,
            amount,
            status
        ) VALUES (
            p_txn_ref,
            p_user_id,
            p_operator,
            p_service_type,
            p_amount,
            'PENDING'
        );

        -- 5. Commit the transaction since both operations succeeded
        COMMIT;

        SET p_status = 'SUCCESS';
        SET p_message = 'Amount deducted and transaction marked as pending.';

    ELSE
        -- Rollback is not strictly necessary here since no data was modified,
        -- but it's good practice to close the transaction context safely.
        ROLLBACK;
        SET p_status = 'INSUFFICIENT_FUNDS';
        SET p_message = 'User does not have enough balance to process this recharge.';
    END IF;

END //

DELIMITER ;
*/