-- Migration 8: Enforce non-negative balance constraint on ai_wallets table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_ai_wallet_balance_non_negative'
    ) THEN
        ALTER TABLE "ai_wallets"
        ADD CONSTRAINT "chk_ai_wallet_balance_non_negative"
        CHECK ("balance" >= 0);
    END IF;
END $$;
