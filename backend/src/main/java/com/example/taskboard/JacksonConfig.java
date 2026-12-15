package com.example.taskboard;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;

import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import tools.jackson.core.JsonParser;
import tools.jackson.core.JsonToken;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.ValueDeserializer;
import tools.jackson.databind.cfg.CoercionAction;
import tools.jackson.databind.cfg.CoercionInputShape;
import tools.jackson.databind.module.SimpleModule;
import tools.jackson.databind.type.LogicalType;

/**
 * 受け取る JSON の読み取りを厳しくする（機能一覧のB-07）。
 * 型の違う値は、読み替えずにエラー（400）にする。
 */
@Configuration(proxyBeanMethods = false)
public class JacksonConfig {

	/** 文字の項目（内容）に、数字や真偽値が送られたときは、文字に読み替えずにエラーにする。 */
	@Bean
	JsonMapperBuilderCustomizer strictTextCoercion() {
		return builder -> builder.withCoercionConfig(LogicalType.Textual, config -> config
				.setCoercion(CoercionInputShape.Integer, CoercionAction.Fail)
				.setCoercion(CoercionInputShape.Float, CoercionAction.Fail)
				.setCoercion(CoercionInputShape.Boolean, CoercionAction.Fail));
	}

	/** 期限は「2026-12-31」の形の文字だけを受け付ける。日時の形、数字、配列は読み替えない。 */
	@Bean
	JsonMapperBuilderCustomizer strictDate() {
		SimpleModule module = new SimpleModule("strict-local-date");
		module.addDeserializer(LocalDate.class, new StrictLocalDateDeserializer());
		return builder -> builder.addModule(module);
	}

	private static final class StrictLocalDateDeserializer extends ValueDeserializer<LocalDate> {

		@Override
		public LocalDate deserialize(JsonParser parser, DeserializationContext context) {
			if (parser.currentToken() != JsonToken.VALUE_STRING) {
				return (LocalDate) context.handleUnexpectedToken(LocalDate.class, parser);
			}
			String text = parser.getString();
			try {
				// LocalDate.parse は「年-月-日」の形だけを受け付ける（2026-02-30 や日時の形はエラー）
				return LocalDate.parse(text);
			}
			catch (DateTimeParseException e) {
				return (LocalDate) context.handleWeirdStringValue(LocalDate.class, text, "日付は「2026-12-31」の形で指定してください");
			}
		}

	}

}
