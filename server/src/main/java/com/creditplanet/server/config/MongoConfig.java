package com.creditplanet.server.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.core.convert.MongoCustomConversions;

@Configuration
public class MongoConfig {
  
  @Bean
  static public MongoCustomConversions mongoCustomConversions(){
    return MongoCustomConversions.create(
      adapter -> adapter.useNativeDriverJavaTimeCodecs()
    );
  }
}
