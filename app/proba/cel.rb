# Добавляет в проект Xcode цель «Proba» (тест с настоящим пальцем, Proba.swift) и схему к ней. Запуск из app/ios/App: ruby ../../proba/cel.rb
# Проект в репозитории не меняется: цель нужна только облачной сборке (.github/workflows/ios.yml), в магазин она не идёт.
require 'xcodeproj'
tut = File.expand_path(__dir__)
proekt = Xcodeproj::Project.open('App.xcodeproj')
igra = proekt.targets.find { |c| c.name == 'App' }
cel = proekt.new_target(:ui_test_bundle, 'Proba', :ios, '16.0')
gruppa = proekt.new_group('Proba', tut)
cel.add_file_references([gruppa.new_file("#{tut}/Proba.swift")])
cel.add_resources([gruppa.new_file("#{tut}/proba.js")])
cel.add_dependency(igra)
cel.build_configurations.each do |k|
  k.build_settings.merge!('TEST_TARGET_NAME' => 'App', 'PRODUCT_NAME' => 'Proba', 'GENERATE_INFOPLIST_FILE' => 'YES', 'SWIFT_VERSION' => '5.0',
                          'PRODUCT_BUNDLE_IDENTIFIER' => 'com.fishert2812.neon.proba', 'TARGETED_DEVICE_FAMILY' => '1')
end
proekt.save
shema = Xcodeproj::XCScheme.new
shema.add_build_target(igra)
shema.add_test_target(cel)
shema.save_as(proekt.path, 'Proba')
puts 'cel.rb: цель и схема Proba добавлены'
