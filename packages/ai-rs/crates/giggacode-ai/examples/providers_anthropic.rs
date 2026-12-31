//! Anthropic Messages & GiggaCode Messages provider example.

#[cfg(all(feature = "anthropic", feature = "giggacode"))]
mod example {
    use giggacode_ai::provider::ModelDefinition;
    use giggacode_ai::providers::anthropic::{self, AnthropicOptions, AnthropicThinking};
    use giggacode_ai::providers::giggacode;
    use giggacode_ai::{Client, Result, Secret, TextRequest};

    pub async fn run(client: &Client) -> Result<String> {
        // #region providers
        // Without `.api_key(...)`, `anthropic::Anthropic::from_env()` reads `ANTHROPIC_API_KEY` lazily into `x-api-key`.
        let _claude = anthropic::Anthropic::from_env()
            .api_key(Secret::new("fixture"))
            .model("claude-sonnet-4-6");

        // Typed Anthropic options (thinking, effort, speed, ...) merge cleanly alongside unknown native keys.
        let _thinking_req = TextRequest::prompt(_claude, "Explain ownership.")
            .native(AnthropicOptions::new().thinking(AnthropicThinking::enabled(2_048)));

        // GiggaCode serves Anthropic Messages under its `messages` API.
        let model = giggacode::GiggaCode::from_env()
            .api_key("fixture")
            .model_with("claude-haiku-5-5", ModelDefinition::api("messages"))?;
        let answer = client
            .text(TextRequest::prompt(model, "Reply with exactly one word: hello").max_tokens(1024))
            .await?;
        // #endregion
        Ok(answer)
    }
}

#[cfg(all(
    feature = "reqwest-transport",
    feature = "anthropic",
    feature = "giggacode"
))]
#[tokio::main]
async fn main() -> giggacode_ai::Result<()> {
    let client = giggacode_ai::Client::default_http();
    println!("{}", example::run(&client).await?);
    Ok(())
}

#[cfg(not(all(
    feature = "reqwest-transport",
    feature = "anthropic",
    feature = "giggacode"
)))]
fn main() {}

#[cfg(all(test, feature = "anthropic", feature = "giggacode"))]
mod tests {
    use std::sync::Arc;

    use giggacode_ai::Client;
    use giggacode_ai_replay::{CassetteTransport, ReplayOptions};

    #[tokio::test]
    async fn replays_opencode_messages_cassette() {
        let transport =
            CassetteTransport::load("giggacode/answers-over-messages", ReplayOptions::default())
                .expect("cassette loads");
        let client = Client::builder()
            .transport(Arc::new(transport.clone()))
            .build()
            .unwrap();
        let answer = super::example::run(&client).await.unwrap();
        assert!(answer.to_ascii_lowercase().contains("hello"));
        transport.assert_exhausted();
    }
}
