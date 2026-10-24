-- Migration 8: Enforce non-negative balance constraint on ai_wallets table
DO $$
DECLARE
    v_neg_count INTEGER;
BEGIN
    -- 1. Check existing data for negative balances before applying constraint
    -- Fail-closed: If any negative balance exists, abort migration without silently modifying data
    SELECT COUNT(*) INTO v_neg_count FROM "ai_wallets" WHERE "balance" < 0;
    IF v_neg_count > 0 THEN
        RAISE EXCEPTION 'MIGRATION_ABORTED: Found % records with negative balance in ai_wallets. Existing balances must not be altered.', v_neg_count;
    END IF;

    -- 2. Idempotently add check constraint preventing negative balances
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_ai_wallet_balance_non_negative'
    ) THEN
        ALTER TABLE "ai_wallets"
        ADD CONSTRAINT "chk_ai_wallet_balance_non_negative"
        CHECK ("balance" >= 0);
    END IF;
END $$;

