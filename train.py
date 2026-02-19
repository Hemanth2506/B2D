"""
model/train.py
Train a MobileNetV2-based construction waste classifier.

Dataset expected structure:
    dataset/
        Concrete/   (images of concrete waste)
        Steel/      (images of steel waste)
        Timber/     (images of timber waste)

Outputs:
    waste_model.h5  — saved Keras model ready for production use
"""

import os
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models, callbacks
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# ─────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────
DATASET_DIR   = os.path.join(os.path.dirname(__file__), '..', 'dataset')
MODEL_SAVE    = os.path.join(os.path.dirname(__file__), 'waste_model.h5')
IMG_SIZE      = (224, 224)
BATCH_SIZE    = 32
EPOCHS_FROZEN = 10   # train classification head with base frozen
EPOCHS_FINE   = 5    # fine-tune last 30 base layers
CLASS_NAMES   = ['Concrete', 'Steel', 'Timber']
NUM_CLASSES   = len(CLASS_NAMES)


def build_data_generators():
    """
    Create ImageDataGenerators with augmentation for training,
    and simple rescaling for validation.
    """
    # MobileNetV2 expects pixel values in [-1, 1]
    train_datagen = ImageDataGenerator(
        preprocessing_function=tf.keras.applications.mobilenet_v2.preprocess_input,
        rotation_range=20,
        width_shift_range=0.15,
        height_shift_range=0.15,
        shear_range=0.1,
        zoom_range=0.2,
        horizontal_flip=True,
        brightness_range=[0.8, 1.2],
        validation_split=0.2,
    )

    train_gen = train_datagen.flow_from_directory(
        DATASET_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training',
        classes=CLASS_NAMES,
        shuffle=True,
    )

    val_gen = train_datagen.flow_from_directory(
        DATASET_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation',
        classes=CLASS_NAMES,
        shuffle=False,
    )

    print(f"\n✅ Training samples  : {train_gen.samples}")
    print(f"✅ Validation samples: {val_gen.samples}")
    print(f"✅ Classes           : {train_gen.class_indices}\n")
    return train_gen, val_gen


def build_model():
    """
    Build transfer learning model:
    - Base: MobileNetV2 pretrained on ImageNet (frozen initially)
    - Head: GlobalAveragePooling → Dropout → Dense (softmax)
    """
    # Load pretrained base without the top classification layers
    base = MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights='imagenet'
    )
    base.trainable = False  # Freeze all base layers initially

    inputs = tf.keras.Input(shape=(*IMG_SIZE, 3))
    x = base(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.3)(x)
    x = layers.Dense(128, activation='relu', kernel_regularizer=tf.keras.regularizers.l2(1e-4))(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(NUM_CLASSES, activation='softmax')(x)

    model = models.Model(inputs, outputs)
    return model, base


def train():
    print("=" * 50)
    print("  WasteWise AI — Model Training")
    print("=" * 50)

    train_gen, val_gen = build_data_generators()
    model, base = build_model()

    # ── Phase 1: Train classification head ──────────────
    print("\n📌 Phase 1: Training classification head (base frozen)...")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    model.summary()

    early_stop = callbacks.EarlyStopping(monitor='val_accuracy', patience=4, restore_best_weights=True)
    reduce_lr  = callbacks.ReduceLROnPlateau(monitor='val_loss', factor=0.3, patience=2, min_lr=1e-6)

    history1 = model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=EPOCHS_FROZEN,
        callbacks=[early_stop, reduce_lr],
        verbose=1,
    )

    # ── Phase 2: Fine-tune top layers of base model ─────
    print("\n📌 Phase 2: Fine-tuning last 30 layers of MobileNetV2...")
    base.trainable = True
    # Only unfreeze the last 30 layers
    for layer in base.layers[:-30]:
        layer.trainable = False

    # Use a lower learning rate to avoid destroying pretrained weights
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    history2 = model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=EPOCHS_FINE,
        callbacks=[early_stop, reduce_lr],
        verbose=1,
    )

    # ── Save model ──────────────────────────────────────
    model.save(MODEL_SAVE)
    print(f"\n✅ Model saved to: {MODEL_SAVE}")

    # Final evaluation
    loss, acc = model.evaluate(val_gen, verbose=0)
    print(f"📊 Final Validation Accuracy: {acc:.2%}")
    print(f"📊 Final Validation Loss    : {loss:.4f}")
    print("\n🎉 Training complete!")


if __name__ == '__main__':
    train()
