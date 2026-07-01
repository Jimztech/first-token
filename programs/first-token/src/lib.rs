use anchor_lang::prelude::*;

declare_id!("GB1n8Jyyg6CZTFk6bob7eMncECKNSRLBS11xLTKpmciA");

#[program]
pub mod first_token {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
